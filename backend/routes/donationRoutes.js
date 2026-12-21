const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/donationController');

router.get('/', ctrl.getAll);
router.get('/donor/:donorId', ctrl.getByDonor);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.delete('/:id', ctrl.remove);

module.exports = router;
