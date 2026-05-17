// routes/contact.js
const express = require('express');
const router = express.Router();
const { getPool, getDBType } = require('../config/database');
const Contact = require('../models/Contact');

// Simple in-memory rate limiter (use express-rate-limit in production)
const submissionsMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const MAX_SUBMISSIONS = 3;

function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const submissions = submissionsMap.get(ip) || [];

  // Remove old submissions outside the window
  const recent = submissions.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (recent.length >= MAX_SUBMISSIONS) {
    return res.status(429).json({
      error: 'Too many messages. Please wait before sending another.',
    });
  }

  recent.push(now);
  submissionsMap.set(ip, recent);
  next();
}

// Sanitize input
function sanitize(str) {
  return str.replace(/[<>]/g, '').trim();
}

// ===========================
// POST /api/contact
// ===========================
router.post('/', rateLimiter, async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email, and message are required' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters' });
    }
    if (name.length > 100 || email.length > 150 || message.length > 2000) {
      return res.status(400).json({ error: 'Input exceeds maximum length' });
    }

    const cleanName = sanitize(name);
    const cleanEmail = email.toLowerCase().trim();
    const cleanMessage = sanitize(message);
    const ip = req.ip || req.connection.remoteAddress;

    if (getDBType() === 'mongodb') {
      const contact = await Contact.create({
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
        ip_address: ip,
      });
      return res.status(201).json({
        success: true,
        id: contact._id,
        message: 'Message received! I\'ll be in touch soon.',
      });
    }

    const { rows } = await getPool().query(
      `INSERT INTO contacts (name, email, message, ip_address)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [cleanName, cleanEmail, cleanMessage, ip]
    );

    res.status(201).json({
      success: true,
      id: rows[0].id,
      message: 'Message received! I\'ll be in touch soon.',
    });
  } catch (err) {
    next(err);
  }
});

// ===========================
// GET /api/contact (admin — protect this in production with auth)
// ===========================
router.get('/', async (req, res, next) => {
  try {
    if (getDBType() === 'mongodb') {
      const contacts = await Contact.find().sort({ createdAt: -1 });
      return res.json(contacts);
    }
    const { rows } = await getPool().query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
