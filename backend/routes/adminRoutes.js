const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
router.get('/', ctrl.handle);
module.exports = router;
