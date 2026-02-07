const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.login = async (req, res) => {
    try {
        const { email, username, password } = req.body;

        if ((!username && !email) || !password) {
            return res.status(400).json({ message: 'Email/Username and password are required' });
        }

        let user;
        if (email) {
            user = await User.findByEmail(email);
        } else {
            user = await User.findByUsername(username);
        }

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.is_active) {
            return res.status(403).json({ message: 'Account is disabled' });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                region_id: user.region_id
            },
            process.env.JWT_SECRET || 'default_secret_key',
            { expiresIn: '8h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                region_id: user.region_id,
                region_name: user.region_name
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
