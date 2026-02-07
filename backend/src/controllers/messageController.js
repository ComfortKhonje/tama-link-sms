const db = require('../config/db');
const smsProvider = require('../services/sms');

exports.sendMessages = async (req, res) => {
    try {
        const { content, farmer_ids } = req.body;
        const sender_id = req.user.id;

        if (!content || !farmer_ids || !Array.isArray(farmer_ids) || farmer_ids.length === 0) {
            return res.status(400).json({ message: 'Content and a list of farmer_ids are required' });
        }

        // 1. Create Message Record
        const [msgResult] = await db.execute(
            'INSERT INTO messages (content, status, sender_id) VALUES (?, ?, ?)',
            [content, 'PROCESSING', sender_id]
        );
        const messageId = msgResult.insertId;

        // 2. Resolve Recipients & Send
        // Isolation check: Ensure these farmers belong to user's region (or user is HQ)
        // For bulk, doing this in loop or IN clause.
        // Let's select the phone numbers for these farmers, applying isolation filter.

        let query = 'SELECT id, phone_number FROM farmers WHERE id IN (?)';
        const params = [farmer_ids];

        if (req.user.role !== 'HQ_ADMIN') {
            query += ' AND region_id = ?';
            params.push(req.user.region_id);
        }

        // mysql2/promise execute doesn't support array for IN clause directly in prepared statement usually?
        // Wait, mysql2 supports it if configured, or we need to expand.
        // Safer to use 'query' instead of 'execute' for IN (?) expansion or handle manual placeholder generation.
        // Using 'query' works with array params for IN clause in some versions, but standard is `db.query`.
        const [farmers] = await db.query(query, params);

        if (farmers.length === 0) {
            await db.execute('UPDATE messages SET status = ? WHERE id = ?', ['FAILED', messageId]);
            return res.status(400).json({ message: 'No valid recipients found (check region permissions)' });
        }

        // 3. Send & Log
        let sentCount = 0;
        let failedCount = 0;

        for (const farmer of farmers) {
            try {
                const result = await smsProvider.send(farmer.phone_number, content);

                await db.execute(
                    'INSERT INTO outbound_logs (message_id, farmer_id, phone_number, status, provider_msg_id) VALUES (?, ?, ?, ?, ?)',
                    [messageId, farmer.id, farmer.phone_number, result.status, result.providerId]
                );

                if (result.status === 'SENT' || result.status === 'DELIVERED') {
                    sentCount++;
                } else {
                    failedCount++;
                }

            } catch (err) {
                console.error(`Error sending to ${farmer.phone_number}:`, err);
                await db.execute(
                    'INSERT INTO outbound_logs (message_id, farmer_id, phone_number, status, provider_msg_id) VALUES (?, ?, ?, ?, ?)',
                    [messageId, farmer.id, farmer.phone_number, 'FAILED', null]
                );
                failedCount++;
            }
        }

        // Update Message Status
        const finalStatus = failedCount === 0 ? 'COMPLETED' : (sentCount === 0 ? 'FAILED' : 'COMPLETED'); // "COMPLETED" even if partial? Or defined logic.
        // Simple logic: Completed if processed. Logs show details.
        await db.execute('UPDATE messages SET status = ? WHERE id = ?', [finalStatus, messageId]);

        res.json({
            message: 'Messages processed',
            messageId,
            total: farmers.length,
            sent: sentCount,
            failed: failedCount
        });

    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.receiveInbound = async (req, res) => {
    try {
        // Mock webhook payload usually has sender and text
        const { from, text } = req.body;

        if (!from || !text) {
            return res.status(400).json({ message: 'Invalid payload' });
        }

        await db.execute(
            'INSERT INTO inbound_messages (sender_phone, content) VALUES (?, ?)',
            [from, text]
        );

        console.log(`[INBOUND] Recieved from ${from}: ${text}`);
        res.status(200).send('Received');
    } catch (error) {
        console.error('Inbound error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
