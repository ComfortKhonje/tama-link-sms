const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// CREATE: Only DATA_OFFICER (or Admin/Manager if allowed, but requirements say DATA_OFFICER focuses on data)
// Assuming Managers can also manage data, or strictly Data Officer? 
// User request: "DATA_OFFICER can create/update", "MESSAGING_OFFICER can only read". 
// It implies HQ/Regional Manager probably have full access or at least read. 
// Let's allow HQ/Region/Data to create/update, Message/Data/Region/HQ to read.
// Actually, strict requirement: "DATA_OFFICER can create/update"
// We'll trust the user: DATA_OFFICER, REGIONAL_MANAGER, HQ_ADMIN for write operations.
const writeRoles = ['HQ_ADMIN', 'REGIONAL_MANAGER', 'DATA_OFFICER'];
const readRoles = ['HQ_ADMIN', 'REGIONAL_MANAGER', 'DATA_OFFICER', 'MESSAGING_OFFICER'];

router.post('/', roleMiddleware(writeRoles), farmerController.createFarmer);
router.get('/', roleMiddleware(readRoles), farmerController.getFarmers);
router.put('/:id', roleMiddleware(writeRoles), farmerController.updateFarmer);
router.delete('/:id', roleMiddleware(writeRoles), farmerController.deleteFarmer);

module.exports = router;
