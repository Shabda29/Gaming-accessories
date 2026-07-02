const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all products
router.get('/', async (req, res) => {
    try {
        console.log('📦 Fetching all products...');
        const [rows] = await db.query('SELECT * FROM products ORDER BY id');
        console.log(`✅ Found ${rows.length} products`);
        res.json(rows);
    } catch (error) {
        console.error('❌ Error fetching products:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get product by ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('❌ Error fetching product:', error.message);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;