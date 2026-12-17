const express = require('express');
const { body, validationResult } = require('express-validator');
const { callProcedure } = require('../config/database');

const router = express.Router();

router.post('/', body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(), async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  try {
    await callProcedure('sp_newsletter_subscribe', [req.body.email]);
    res.status(200).json({ message: 'You are subscribed to the Flacio newsletter' });
  } catch (error) { next(error); }
});

module.exports = router;
