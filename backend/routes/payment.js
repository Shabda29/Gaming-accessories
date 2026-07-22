const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

const KHALTI_BASE_URL = process.env.KHALTI_BASE_URL || 'https://dev.khalti.com/api/v2';
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ---------------------------------------------------------------
// Khalti ePayment (KPG-2) integration
// Docs: https://docs.khalti.com/khalti-epayment/
// ---------------------------------------------------------------

// Create a pending order from the user's cart and start a Khalti payment
router.post('/khalti/initiate', auth, async (req, res) => {
    const { shipping_address, phone } = req.body;
    const user_id = req.user.id;

    if (!shipping_address) {
        return res.status(400).json({ error: 'Shipping address is required' });
    }

    if (!KHALTI_SECRET_KEY) {
        return res.status(500).json({ error: 'Khalti is not configured on the server' });
    }

    try {
        await db.query('START TRANSACTION');

        // Get user info
        const [userRows] = await db.query(
            'SELECT username, email, full_name FROM users WHERE id = ?',
            [user_id]
        );
        const user = userRows[0];

        // Get cart items
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [user_id]
        );

        if (cartItems.length === 0) {
            await db.query('ROLLBACK');
            return res.status(400).json({ error: 'Cart is empty' });
        }

        // Calculate total (matches the same rule used in /orders/checkout)
        const itemsTotal = cartItems.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );
        const shippingFee = itemsTotal >= 5000 ? 0 : 250;
        const total_amount = itemsTotal + shippingFee;

        // Create the order in a pending state
        const [orderResult] = await db.query(
            `INSERT INTO orders (
                user_id, customer_name, customer_email, customer_address, 
                customer_phone, total_amount, status, payment_status, payment_method
            ) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending', 'khalti')`,
            [
                user_id,
                user.full_name || user.username,
                user.email,
                shipping_address,
                phone || null,
                total_amount
            ]
        );

        const orderId = orderResult.insertId;

        // Create order items
        for (const item of cartItems) {
            await db.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.price]
            );
        }

        // Clear the cart now that the order has been created
        await db.query('DELETE FROM cart WHERE user_id = ?', [user_id]);

        // Amount must be sent to Khalti in paisa
        const amountInPaisa = Math.round(total_amount * 100);

        const khaltiPayload = {
            return_url: `${FRONTEND_URL}/payment/callback`,
            website_url: FRONTEND_URL,
            amount: amountInPaisa,
            purchase_order_id: String(orderId),
            purchase_order_name: `GameGear Hub Order #${orderId}`,
            customer_info: {
                name: user.full_name || user.username,
                email: user.email,
                phone: phone || '9800000000'
            }
        };

        const khaltiResponse = await fetch(`${KHALTI_BASE_URL}/epayment/initiate/`, {
            method: 'POST',
            headers: {
                'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(khaltiPayload)
        });

        const khaltiData = await khaltiResponse.json();

        if (!khaltiResponse.ok || !khaltiData.pidx) {
            await db.query('ROLLBACK');
            console.error('Khalti initiate error:', khaltiData);
            return res.status(400).json({
                error: 'Failed to initiate Khalti payment',
                details: khaltiData
            });
        }

        // Save the pidx against the order so we can verify it later
        await db.query(
            'UPDATE orders SET khalti_pidx = ? WHERE id = ?',
            [khaltiData.pidx, orderId]
        );

        await db.query('COMMIT');

        res.json({
            success: true,
            order_id: orderId,
            pidx: khaltiData.pidx,
            payment_url: khaltiData.payment_url,
            expires_at: khaltiData.expires_at
        });

    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Khalti initiate error:', error);
        res.status(500).json({ error: 'Failed to initiate payment: ' + error.message });
    }
});

// Verify a Khalti payment using the lookup API and update the order accordingly
router.post('/khalti/verify', auth, async (req, res) => {
    const { pidx } = req.body;
    const user_id = req.user.id;

    if (!pidx) {
        return res.status(400).json({ error: 'pidx is required' });
    }

    if (!KHALTI_SECRET_KEY) {
        return res.status(500).json({ error: 'Khalti is not configured on the server' });
    }

    try {
        // Make sure this pidx belongs to an order owned by this user
        const [orderRows] = await db.query(
            'SELECT * FROM orders WHERE khalti_pidx = ? AND user_id = ?',
            [pidx, user_id]
        );

        if (orderRows.length === 0) {
            return res.status(404).json({ error: 'Order not found for this payment' });
        }

        const order = orderRows[0];

        const lookupResponse = await fetch(`${KHALTI_BASE_URL}/epayment/lookup/`, {
            method: 'POST',
            headers: {
                'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pidx })
        });

        const lookupData = await lookupResponse.json();

        if (!lookupResponse.ok) {
            console.error('Khalti lookup error:', lookupData);
            return res.status(400).json({ error: 'Failed to verify payment', details: lookupData });
        }

        // Per Khalti docs, only "Completed" should be treated as a successful payment
        if (lookupData.status === 'Completed') {
            await db.query(
                `UPDATE orders 
                 SET payment_status = 'paid', status = 'processing', khalti_transaction_id = ? 
                 WHERE id = ?`,
                [lookupData.transaction_id, order.id]
            );

            return res.json({
                success: true,
                status: 'Completed',
                order_id: order.id,
                total_amount: order.total_amount
            });
        }

        // Anything else (Pending, Expired, User canceled, Refunded, etc.) is not a success
        if (lookupData.status === 'User canceled' || lookupData.status === 'Expired') {
            await db.query(
                `UPDATE orders SET payment_status = 'failed', status = 'cancelled' WHERE id = ?`,
                [order.id]
            );
        }

        return res.json({
            success: false,
            status: lookupData.status,
            order_id: order.id
        });

    } catch (error) {
        console.error('Khalti verify error:', error);
        res.status(500).json({ error: 'Failed to verify payment: ' + error.message });
    }
});

module.exports = router;
