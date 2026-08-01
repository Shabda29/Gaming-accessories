const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const isAdmin = require('../middleware/admin');

// ==================== USER MANAGEMENT ====================

// Get all users
router.get('/users', isAdmin, async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, username, email, full_name, phone, address, role, created_at FROM users ORDER BY id DESC'
        );
        res.json({ success: true, users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get user by ID
router.get('/users/:id', isAdmin, async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, username, email, full_name, phone, address, role, created_at FROM users WHERE id = ?',
            [req.params.id]
        );
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ success: true, user: users[0] });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// Update user
router.put('/users/:id', isAdmin, async (req, res) => {
    const { full_name, phone, address, role } = req.body;
    const userId = req.params.id;

    try {
        // Check if user exists
        const [existing] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Prevent admin from changing their own role
        if (userId == req.user.id) {
            return res.status(400).json({ error: 'Cannot change your own role' });
        }

        await db.query(
            'UPDATE users SET full_name = ?, phone = ?, address = ?, role = ? WHERE id = ?',
            [full_name || null, phone || null, address || null, role || 'user', userId]
        );

        const [updated] = await db.query(
            'SELECT id, username, email, full_name, phone, address, role FROM users WHERE id = ?',
            [userId]
        );

        res.json({ success: true, message: 'User updated successfully', user: updated[0] });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// Delete user
router.delete('/users/:id', isAdmin, async (req, res) => {
    const userId = req.params.id;

    try {
        // Check if user exists
        const [existing] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Prevent admin from deleting themselves
        if (userId == req.user.id) {
            return res.status(400).json({ error: 'Cannot delete your own account' });
        }

        // Prevent deleting a user who has pending/processing orders
        const [activeOrders] = await db.query(
            `SELECT id FROM orders WHERE user_id = ? AND status IN ('pending', 'processing')`,
            [userId]
        );
        if (activeOrders.length > 0) {
            return res.status(400).json({ error: 'Cannot delete user with pending or processing orders' });
        }

        await db.query('DELETE FROM users WHERE id = ?', [userId]);
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// ==================== PRODUCT MANAGEMENT ====================

// Get all products (admin view with pagination)
router.get('/products', isAdmin, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    try {
        let query = 'SELECT * FROM products';
        let countQuery = 'SELECT COUNT(*) as total FROM products';
        let params = [];

        if (search) {
            query += ' WHERE name LIKE ? OR brand LIKE ? OR category LIKE ?';
            countQuery += ' WHERE name LIKE ? OR brand LIKE ? OR category LIKE ?';
            const searchParam = `%${search}%`;
            params = [searchParam, searchParam, searchParam];
        }

        query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
        
        const [products] = await db.query(query, [...params, limit, offset]);
        const [countResult] = await db.query(countQuery, params);
        const total = countResult[0].total;

        res.json({
            success: true,
            products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Create product
router.post('/products', isAdmin, async (req, res) => {
    const { name, description, price, category, image_url, brand, rating, reviews, badge, accent_color, specs, original_price, stock } = req.body;

    if (!name || !price) {
        return res.status(400).json({ error: 'Name and price are required' });
    }

    try {
        const [result] = await db.query(
            `INSERT INTO products (name, description, price, category, image_url, brand, rating, reviews, badge, accent_color, specs, original_price, stock) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                price,
                category || null,
                image_url || null,
                brand || null,
                rating || 4.5,
                reviews || 0,
                badge || null,
                accent_color || null,
                specs ? JSON.stringify(specs) : null,
                original_price || null,
                stock || 10
            ]
        );

        const [newProduct] = await db.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
        res.status(201).json({ success: true, message: 'Product created successfully', product: newProduct[0] });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update product
router.put('/products/:id', isAdmin, async (req, res) => {
    const productId = req.params.id;
    const { name, description, price, category, image_url, brand, rating, reviews, badge, accent_color, specs, original_price, stock } = req.body;

    try {
        // Check if product exists
        const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        await db.query(
            `UPDATE products SET 
                name = ?, description = ?, price = ?, category = ?, 
                image_url = ?, brand = ?, rating = ?, reviews = ?, 
                badge = ?, accent_color = ?, specs = ?, original_price = ?, stock = ? 
             WHERE id = ?`,
            [
                name !== undefined ? name : existing[0].name,
                description !== undefined ? description : existing[0].description,
                price !== undefined ? price : existing[0].price,
                category !== undefined ? category : existing[0].category,
                image_url !== undefined ? image_url : existing[0].image_url,
                brand !== undefined ? brand : existing[0].brand,
                rating !== undefined ? rating : existing[0].rating,
                reviews !== undefined ? reviews : existing[0].reviews,
                badge !== undefined ? badge : existing[0].badge,
                accent_color !== undefined ? accent_color : existing[0].accent_color,
                specs !== undefined
                    ? (specs ? JSON.stringify(specs) : null)
                    : (existing[0].specs != null && typeof existing[0].specs !== 'string'
                        ? JSON.stringify(existing[0].specs)
                        : existing[0].specs),
                original_price !== undefined ? original_price : existing[0].original_price,
                stock !== undefined ? stock : existing[0].stock,
                productId
            ]
        );

        const [updated] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
        res.json({ success: true, message: 'Product updated successfully', product: updated[0] });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete product
router.delete('/products/:id', isAdmin, async (req, res) => {
    const productId = req.params.id;

    try {
        // Check if product exists
        const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        await db.query('DELETE FROM products WHERE id = ?', [productId]);
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// ==================== ORDER MANAGEMENT ====================

// Get all orders
router.get('/orders', isAdmin, async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const status = req.query.status || '';

    try {
        let query = 'SELECT * FROM orders';
        let countQuery = 'SELECT COUNT(*) as total FROM orders';
        let params = [];

        if (status) {
            query += ' WHERE status = ?';
            countQuery += ' WHERE status = ?';
            params = [status];
        }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        
        const [orders] = await db.query(query, [...params, limit, offset]);
        const [countResult] = await db.query(countQuery, params);
        const total = countResult[0].total;

        // Get order items for each order
        for (const order of orders) {
            const [items] = await db.query(
                `SELECT oi.*, p.name, p.image_url 
                 FROM order_items oi 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json({
            success: true,
            orders,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get order by ID
router.get('/orders/:id', isAdmin, async (req, res) => {
    try {
        const [orderRows] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        if (orderRows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const [itemsRows] = await db.query(
            `SELECT oi.*, p.name, p.image_url, p.brand 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({
            success: true,
            order: orderRows[0],
            items: itemsRows
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Update order status
router.put('/orders/:id/status', isAdmin, async (req, res) => {
    const { status } = req.body;
    const orderId = req.params.id;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    try {
        const [existing] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
        if (existing.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        await db.query(
            'UPDATE orders SET status = ? WHERE id = ?',
            [status, orderId]
        );

        res.json({
            success: true,
            message: 'Order status updated successfully',
            status
        });
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// Get dashboard stats
router.get('/stats', isAdmin, async (req, res) => {
    try {
        // Total users
        const [userCount] = await db.query('SELECT COUNT(*) as total FROM users');
        
        // Total products
        const [productCount] = await db.query('SELECT COUNT(*) as total FROM products');
        
        // Total orders
        const [orderCount] = await db.query('SELECT COUNT(*) as total FROM orders');
        
        // Total revenue
        const [revenue] = await db.query('SELECT SUM(total_amount) as total FROM orders WHERE status != "cancelled"');
        
        // Orders by status
        const [orderStatus] = await db.query(
            'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
        );
        
        // Recent orders (last 5)
        const [recentOrders] = await db.query(
            'SELECT * FROM orders ORDER BY created_at DESC LIMIT 5'
        );

        // Top products
        const [topProducts] = await db.query(
            `SELECT p.id, p.name, p.image_url, SUM(oi.quantity) as total_sold 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             GROUP BY p.id 
             ORDER BY total_sold DESC 
             LIMIT 5`
        );

        res.json({
            success: true,
            stats: {
                totalUsers: userCount[0].total,
                totalProducts: productCount[0].total,
                totalOrders: orderCount[0].total,
                totalRevenue: revenue[0].total || 0,
                orderStatus,
                recentOrders,
                topProducts
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

module.exports = router;