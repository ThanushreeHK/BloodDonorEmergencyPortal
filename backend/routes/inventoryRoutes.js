const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/inventoryController');

router.get('/', ctrl.getAll);
router.get('/:hospitalId', ctrl.getByHospital);
router.put('/:hospitalId', ctrl.update);
router.post('/:hospitalId/adjust', ctrl.adjust);

module.exports = router;
