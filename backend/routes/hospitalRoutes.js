const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/hospitalController');

router.get('/', ctrl.getAll);
router.get('/:uid', ctrl.getById);
router.put('/:uid', ctrl.update);

module.exports = router;
