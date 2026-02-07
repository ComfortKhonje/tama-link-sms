const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../src/config/db');

async function migrate() {
    try {
        console.log('Checking if email column exists in users table...');

        // Check columns
        const [rows] = await db.execute("SHOW COLUMNS FROM users LIKE 'email'");

        if (rows.length > 0) {
            console.log('Email column already exists.');
        } else {
            console.log('Adding email column...');
            await db.execute("ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE AFTER username");
            console.log('Email column added successfully.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
