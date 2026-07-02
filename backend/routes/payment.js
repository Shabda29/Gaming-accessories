const express = require('express');
const router = express.Router();

// Payment placeholder - eSewa will be integrated later
router.post('/initiate', async (req, res) => {
    // This is a placeholder for future eSewa integration
    res.json({ 
        message: 'Payment gateway will be integrated soon',
        status: 'pending'
    });
});

module.exports = router;