const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const db = require('../src/config/db');
const bcrypt = require('bcrypt');

const REGIONS_TO_SEED = [
    { name: 'North', code: 'NOR' },
    { name: 'Central', code: 'CEN' },
    { name: 'South', code: 'SOU' },
];

const USERS_TO_SEED = [
    {
        username: 'admin',
        email: 'admin@tama-link.org',
        password: 'password123',
        role: 'HQ_ADMIN',
        region_name: null
    },
    {
        username: 'manager_north',
        email: 'manager.north@tama-link.org',
        password: 'password123',
        role: 'REGIONAL_MANAGER',
        region_name: 'North'
    },
    {
        username: 'data_officer_north',
        email: 'data.north@tama-link.org',
        password: 'password123',
        role: 'DATA_OFFICER',
        region_name: 'North'
    },
    {
        username: 'messaging_officer_north',
        email: 'messaging.north@tama-link.org',
        password: 'password123',
        role: 'MESSAGING_OFFICER',
        region_name: 'North'
    },
    {
        username: 'manager_central',
        email: 'manager.central@tama-link.org',
        password: 'password123',
        role: 'REGIONAL_MANAGER',
        region_name: 'Central'
    },
    {
        username: 'messaging_officer_central',
        email: 'messaging.central@tama-link.org',
        password: 'password123',
        role: 'MESSAGING_OFFICER',
        region_name: 'Central'
    }
];

async function seedSystem() {
    try {
        console.log('Starting System Seeder...');
        const regionMap = {};

        // 1. Seed Regions
        console.log('--- Seeding Regions ---');
        for (const region of REGIONS_TO_SEED) {
            const [rows] = await db.execute('SELECT * FROM regions WHERE name = ?', [region.name]);
            let regionId;

            if (rows.length > 0) {
                console.log(`Region '${region.name}' exists (ID: ${rows[0].id}).`);
                regionId = rows[0].id;
            } else {
                console.log(`Creating region '${region.name}'...`);
                const [result] = await db.execute(
                    'INSERT INTO regions (name, code, is_active) VALUES (?, ?, 1)',
                    [region.name, region.code]
                );
                regionId = result.insertId;
                console.log(`  -> Created (ID: ${regionId}).`);
            }
            regionMap[region.name] = regionId;
        }

        // 2. Seed Users
        console.log('\n--- Seeding Users ---');
        for (const user of USERS_TO_SEED) {
            console.log(`Processing user: ${user.username} (${user.role})...`);

            // Resolve Region ID
            let regionId = null;
            if (user.region_name) {
                regionId = regionMap[user.region_name];
                if (!regionId) {
                    console.warn(`  ! Warning: Region '${user.region_name}' not found. Skipping user.`);
                    continue;
                }
            }

            // Check by Username
            const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [user.username]);

            if (rows.length > 0) {
                const existingUser = rows[0];
                console.log(`  -> User '${user.username}' exists.`);

                let updates = [];
                let params = [];

                if (existingUser.email !== user.email) {
                    updates.push('email = ?');
                    params.push(user.email);
                }

                // Update region if changed (optional, but good for syncing seed)
                if (existingUser.region_id !== regionId) {
                    updates.push('region_id = ?');
                    params.push(regionId);
                }

                if (updates.length > 0) {
                    console.log(`  -> Updating: ${updates.join(', ')}...`);
                    params.push(existingUser.id);
                    await db.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
                    console.log('  -> Updated.');
                } else {
                    console.log('  -> Up to date.');
                }

            } else {
                console.log(`  -> Creating user...`);
                const passwordHash = await bcrypt.hash(user.password, 10);

                await db.execute(
                    'INSERT INTO users (username, email, password_hash, role, region_id, is_active) VALUES (?, ?, ?, ?, ?, 1)',
                    [user.username, user.email, passwordHash, user.role, regionId]
                );
                console.log(`  -> Created successfully.`);
            }
        }

        console.log('\nSeeding completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding system:', error);
        process.exit(1);
    }
}

seedSystem();
