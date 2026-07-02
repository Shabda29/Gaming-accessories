const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Get user's cart
router.get('/', auth, async (req, res) => {
    try {
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.brand, p.accent_color 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [req.user.id]
        );
        res.json(cartItems);
    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({ error: 'Failed to fetch cart' });
    }
});

// Add item to cart
router.post('/add', auth, async (req, res) => {
    const { product_id, quantity = 1 } = req.body;
    const user_id = req.user.id;

    if (!product_id) {
        return res.status(400).json({ error: 'Product ID is required' });
    }

    try {
        // Check if product exists
        const [product] = await db.query(
            'SELECT * FROM products WHERE id = ?',
            [product_id]
        );
        if (product.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Check if item already in cart
        const [existing] = await db.query(
            'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
            [user_id, product_id]
        );

        if (existing.length > 0) {
            // Update quantity
            await db.query(
                'UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?',
                [quantity, user_id, product_id]
            );
        } else {
            // Add new item
            await db.query(
                'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
                [user_id, product_id, quantity]
            );
        }

        // Get updated cart
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.brand, p.accent_color 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [user_id]
        );

        res.status(201).json({
            success: true,
            message: 'Item added to cart',
            cart: cartItems
        });
    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ error: 'Failed to add to cart' });
    }
});

// Update cart item quantity
router.put('/update/:product_id', auth, async (req, res) => {
    const { product_id } = req.params;
    const { quantity } = req.body;
    const user_id = req.user.id;

    if (!quantity || quantity < 1) {
        return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    try {
        await db.query(
            'UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
            [quantity, user_id, product_id]
        );

        // Get updated cart
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.brand, p.accent_color 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [user_id]
        );

        res.json({
            success: true,
            message: 'Cart updated',
            cart: cartItems
        });
    } catch (error) {
        console.error('Error updating cart:', error);
        res.status(500).json({ error: 'Failed to update cart' });
    }
});

// Remove item from cart
router.delete('/remove/:product_id', auth, async (req, res) => {
    const { product_id } = req.params;
    const user_id = req.user.id;

    try {
        await db.query(
            'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
            [user_id, product_id]
        );

        // Get updated cart
        const [cartItems] = await db.query(
            `SELECT c.*, p.name, p.price, p.image_url, p.brand, p.accent_color 
             FROM cart c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [user_id]
        );

        res.json({
            success: true,
            message: 'Item removed from cart',
            cart: cartItems
        });
    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({ error: 'Failed to remove from cart' });
    }
});

// Clear cart
router.delete('/clear', auth, async (req, res) => {
    const user_id = req.user.id;

    try {
        await db.query(
            'DELETE FROM cart WHERE user_id = ?',
            [user_id]
        );

        res.json({
            success: true,
            message: 'Cart cleared',
            cart: []
        });
    } catch (error) {
        console.error('Error clearing cart:', error);
        res.status(500).json({ error: 'Failed to clear cart' });
    }
});

// Get cart count
router.get('/count', auth, async (req, res) => {
    try {
        const [result] = await db.query(
            'SELECT SUM(quantity) as count FROM cart WHERE user_id = ?',
            [req.user.id]
        );
        res.json({ count: result[0].count || 0 });
    } catch (error) {
        console.error('Error getting cart count:', error);
        res.status(500).json({ error: 'Failed to get cart count' });
    }
});

module.exports = router;