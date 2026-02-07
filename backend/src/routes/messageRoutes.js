const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Send Message: Authenticated users (Permissions can be refined)
router.post('/send', authMiddleware, roleMiddleware(['HQ_ADMIN', 'REGIONAL_MANAGER', 'MESSAGING_OFFICER']), messageController.sendMessages);

// Inbound Webhook: Public enpoint (usually secured by signature, but open for mock)
// Note: No auth middleware here as it comes from provider
router.post('/inbound', messageController.receiveInbound);

module.exports = router;
