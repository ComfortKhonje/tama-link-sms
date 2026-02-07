const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../src/config/db');

async function checkRegions() {
    try {
        console.log('Fetching regions...');
        const [rows] = await db.execute('SELECT * FROM regions');
        console.log('Regions:', rows);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkRegions();
