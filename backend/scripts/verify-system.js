const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../src/config/db');

const API_URL = 'http://localhost:4000/api';

async function verify() {
    console.log('--- STARTING VERIFICATION ---');

    // 0. Ensure a Region and Area/Club exist
    console.log('Seeding metadata (Region/Area/Club)...');
    try {
        await db.execute('INSERT IGNORE INTO regions (id, name, code) VALUES (1, "North", "NOR")');
        await db.execute('INSERT IGNORE INTO areas (id, region_id, name, code) VALUES (1, 1, "Area 1", "A1")');
        await db.execute('INSERT IGNORE INTO clubs (id, area_id, name, code) VALUES (1, 1, "Club 1", "C1")');
    } catch (e) {
        console.log('Metadata seed error (might exist):', e.message);
    }

    // 1. Login
    console.log('\n1. Logging in as Admin...');
    let token;
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'password123'
            })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        token = data.token;
        console.log('Login successful. Token received.');
    } catch (e) {
        console.error('Login failed:', e.message);
        process.exit(1);
    }

    const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    // 2. Create Farmer
    console.log('\n2. Creating Farmer...');
    let farmerId;
    try {
        const uniquePhone = `+265999${Math.floor(Math.random() * 1000000)}`;
        const res = await fetch(`${API_URL}/farmers`, {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
                first_name: 'John',
                last_name: 'Doe',
                phone_number: uniquePhone,
                region_id: 1,
                area_id: 1,
                club_id: 1
            })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        farmerId = data.id;
        console.log(`Farmer created with ID: ${farmerId}`);
    } catch (e) {
        console.error('Create farmer failed:', e.message);
        // Continue anyway to try messaging check if farmer exists? No, block.
        process.exit(1);
    }

    // 3. Send SMS
    console.log('\n3. Sending Bulk SMS...');
    try {
        const res = await fetch(`${API_URL}/messages/send`, {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
                content: 'Hello Farmer, this is a test.',
                farmer_ids: [farmerId]
            })
        });
        const data = await res.json();
        console.log('Send Result:', data);
    } catch (e) {
        console.error('Send SMS failed:', e.message);
    }

    // 4. Verify Logs in DB
    console.log('\n4. Verifying Outbound Logs...');
    const [rows] = await db.execute('SELECT * FROM outbound_logs ORDER BY id DESC LIMIT 1');
    console.log('Latest Log Entry:', rows[0]);

    if (rows.length > 0 && rows[0].farmer_id === farmerId) {
        console.log('✅ VERIFICATION SUCCESS: Log found for farmer.');
    } else {
        console.error('❌ VERIFICATION FAILED: No log found.');
    }

    // 5. Inbound Webhook
    console.log('\n5. Testing Inbound Webhook...');
    try {
        const res = await fetch(`${API_URL}/messages/inbound`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: '+265999000000',
                text: 'I received the message!'
            })
        });
        console.log(`Inbound webhook response: ${res.status} ${res.statusText}`);
    } catch (e) {
        console.error('Inbound webhook failed:', e.message);
    }

    console.log('\n--- VERIFICATION COMPLETE ---');
    process.exit(0);
}

verify();
