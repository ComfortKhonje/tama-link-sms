const db = require('../config/db');

class User {
    static async findByUsername(username) {
        const query = `
            SELECT u.*, r.name as region_name
            FROM users u
            LEFT JOIN regions r ON u.region_id = r.id
            WHERE u.username = ?
        `;
        const [rows] = await db.execute(query, [username]);
        return rows[0];
    }

    static async findByEmail(email) {
        const query = `
            SELECT u.*, r.name as region_name
            FROM users u
            LEFT JOIN regions r ON u.region_id = r.id
            WHERE u.email = ?
        `;
        const [rows] = await db.execute(query, [email]);
        return rows[0];
    }

    static async create(userData) {
        const { username, email, password_hash, role, region_id } = userData;
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password_hash, role, region_id) VALUES (?, ?, ?, ?, ?)',
            [username, email || null, password_hash, role, region_id || null]
        );
        return result.insertId;
    }
}

module.exports = User;
