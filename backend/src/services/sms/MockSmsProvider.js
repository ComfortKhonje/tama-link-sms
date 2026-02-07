const SmsProvider = require('./SmsProvider');
const crypto = require('crypto');

class MockSmsProvider extends SmsProvider {
    async send(to, message) {
        console.log(`[MOCK SMS] Sending to ${to}: "${message}"`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 100));

        // Randomize status: 80% SENT (success), 10% DELIVERED (if immediate), 10% FAILED
        const rand = Math.random();
        let status = 'SENT';
        if (rand > 0.9) status = 'FAILED';
        // Note: Real providers usually return 'SENT' or 'QUEUED' initially. 'DELIVERED' comes via callback/polling.
        // For mock purposes, we'll return SENT or FAILED immediately as the synchronous result of the API call.

        const providerId = `mock_${crypto.randomBytes(8).toString('hex')}`;

        console.log(`[MOCK SMS] Result: ${status}, ID: ${providerId}`);

        return {
            status,
            providerId
        };
    }
}

module.exports = MockSmsProvider;
