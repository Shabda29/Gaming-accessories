// One-off CLI utility for promoting a user to admin.
// Usage:
//   node scripts/makeAdmin.js user@example.com
//   npm run make-admin -- user@example.com
//
// Deliberately NOT exposed as an API endpoint — anyone hitting a public
// route could self-promote. This requires direct access to the server/DB,
// which is the right bar for granting admin rights.

const db = require('../config/db');

const email = process.argv[2];

if (!email) {
    console.error('Usage: node scripts/makeAdmin.js <email>');
    process.exit(1);
}

(async () => {
    try {
        const [users] = await db.query('SELECT id, username, email, role FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            console.error(`No user found with email "${email}". Register the account first, then run this script.`);
            process.exit(1);
        }

        const user = users[0];

        if (user.role === 'admin') {
            console.log(`"${user.username}" (${user.email}) is already an admin.`);
            process.exit(0);
        }

        await db.query('UPDATE users SET role = ? WHERE id = ?', ['admin', user.id]);
        console.log(`✅ "${user.username}" (${user.email}) is now an admin.`);
        console.log('They should log out and back in for the change to take effect.');
        process.exit(0);
    } catch (error) {
        console.error('Failed to promote user:', error.message);
        process.exit(1);
    }
})();
