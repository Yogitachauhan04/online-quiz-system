const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

// REGISTER (NO HASH)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  const [check] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
  if (check.length) return res.json({ message: 'Email exists' });

  // Insert plain password (NO bcrypt)
  await pool.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, password]
  );

  res.json({ message: 'Registered' });
});

// LOGIN (PLAIN PASSWORD)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
  if (!rows.length) return res.json({ message: 'Invalid login' });

  const user = rows[0];

  // Plain password check
  if (password !== user.password) {
    return res.json({ message: 'Invalid password' });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET
  );

  res.json({ token, user });
});

module.exports = router;

