const express = require('express');
const router = express.Router();
const { generateAdvice } = require('../controllers/adviceController');
const jwt = require('jsonwebtoken');

// simple auth middleware copied from auth
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// POST /api/advice/allocate
// body: {goals: [{name, priority(1-10), targetAmount, monthsUntilTarget, currentSaved}], monthlyIncome, emergencyBufferMonths}
router.post('/allocate', authMiddleware, generateAdvice);

module.exports = router;
