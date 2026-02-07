class SmsProvider {
    /**
     * Send an SMS to a single recipient
     * @param {string} to - Phone number
     * @param {string} message - Message content
     * @returns {Promise<{status: 'SENT'|'DELIVERED'|'FAILED', providerId: string}>}
     */
    async send(to, message) {
        throw new Error('Method not implemented');
    }
}

module.exports = SmsProvider;
