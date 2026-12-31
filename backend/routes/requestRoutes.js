const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');
const { createRequest, acceptRequest } = require('../controllers/requestController');

// Rate limit ONLY the create-request endpoint (it sends emails to many donors).
// Accept is NOT limited so donors can always click the email link.
const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== 'production', // skipped in local dev
  message: { success: false, message: 'Too many requests. Please try again later.' }
});

// POST /api/requests        -> create an emergency request
router.post('/', createLimiter, createRequest);

// POST /api/requests/accept -> donor accepts a request (no rate limit)
router.post('/accept', acceptRequest);

module.exports = router;