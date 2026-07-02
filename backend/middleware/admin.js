const auth = require('./auth');

const isAdmin = async (req, res, next) => {
    try {
        // First verify the token
        auth(req, res, async (err) => {
            if (err) {
                return res.status(401).json({ error: 'Authentication required' });
            }

            // Check if user is admin
            if (req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            next();
        });
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = isAdmin;