const db = require('../config/db');

class Farmer {
    static async create(data) {
        const { first_name, last_name, phone_number, region_id, area_id, club_id } = data;
        const [result] = await db.execute(
            'INSERT INTO farmers (first_name, last_name, phone_number, region_id, area_id, club_id) VALUES (?, ?, ?, ?, ?, ?)',
            [first_name, last_name, phone_number, region_id, area_id, club_id]
        );
        return result.insertId;
    }

    static async findAll(filters = {}) {
        let query = `
            SELECT 
                f.*,
                r.name as region_name,
                a.name as area_name,
                c.name as club_name
            FROM farmers f
            LEFT JOIN regions r ON f.region_id = r.id
            LEFT JOIN areas a ON f.area_id = a.id
            LEFT JOIN clubs c ON f.club_id = c.id
            WHERE f.is_active = TRUE
        `;
        const params = [];

        if (filters.region_id) {
            query += ' AND f.region_id = ?';
            params.push(filters.region_id);
        }

        const [rows] = await db.execute(query, params);
        return rows;
    }

    static async findById(id) {
        const query = `
            SELECT 
                f.*,
                r.name as region_name,
                a.name as area_name,
                c.name as club_name
            FROM farmers f
            LEFT JOIN regions r ON f.region_id = r.id
            LEFT JOIN areas a ON f.area_id = a.id
            LEFT JOIN clubs c ON f.club_id = c.id
            WHERE f.id = ? AND f.is_active = TRUE
        `;
        const [rows] = await db.execute(query, [id]);
        return rows[0];
    }

    static async update(id, data) {
        // Construct dynamic update query
        const fields = [];
        const params = [];

        if (data.first_name) { fields.push('first_name = ?'); params.push(data.first_name); }
        if (data.last_name) { fields.push('last_name = ?'); params.push(data.last_name); }
        if (data.phone_number) { fields.push('phone_number = ?'); params.push(data.phone_number); }
        // region/area/club usually don't change often but can be added if needed

        if (fields.length === 0) return false;

        params.push(id);
        const query = `UPDATE farmers SET ${fields.join(', ')} WHERE id = ?`;

        const [result] = await db.execute(query, params);
        return result.affectedRows > 0;
    }

    static async softDelete(id) {
        const [result] = await db.execute('UPDATE farmers SET is_active = FALSE WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Farmer;
