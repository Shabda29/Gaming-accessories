const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Create order from cart
router.post('/checkout', auth, async (req, res) => {
    const { shipping_address, phone, notes } = req.body;
    const user_id = req.user.id;

    if (!shipping_address) {
        return res.status(400).json({ error: 'Shipping address is required' });
    }

    try {
        // Start transaction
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

        // Calculate total
        const total_amount = cartItems.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );

        // Create order
        const [orderResult] = await db.query(
            `INSERT INTO orders (
                user_id, customer_name, customer_email, customer_address, 
                customer_phone, total_amount, status, payment_status
            ) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending')`,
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

        // Clear cart
        await db.query('DELETE FROM cart WHERE user_id = ?', [user_id]);

        await db.query('COMMIT');

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            order_id: orderId,
            total_amount: total_amount
        });

    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Checkout error:', error);
        res.status(500).json({ error: 'Failed to place order: ' + error.message });
    }
});

// Get user's orders
router.get('/my-orders', auth, async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
            [req.user.id]
        );
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get order details
router.get('/:id', auth, async (req, res) => {
    try {
        const [orderRows] = await db.query(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (orderRows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const [itemsRows] = await db.query(
            `SELECT oi.*, p.name, p.image_url 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({
            order: orderRows[0],
            items: itemsRows
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

module.exports = router;