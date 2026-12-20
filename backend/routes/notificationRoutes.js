const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');

router.post('/emergency-email', ctrl.sendEmergencyEmail);
router.get('/user/:userId', ctrl.getNotifications);
router.put('/:id/read', ctrl.markAsRead);

module.exports = router;