const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const db = require('../config/db');
const {
  isNonEmptyString,
  isValidEmail,
  optionalString,
} = require('../utils/validation');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { first_name, last_name, email, password, phone } = req.body || {};
  const normalisedEmail =
    typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalisedPhone = optionalString(phone, 30);

  if (
    !isNonEmptyString(first_name, 100) ||
    !isNonEmptyString(last_name, 100) ||
    !isValidEmail(normalisedEmail) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 72 ||
    normalisedPhone === undefined
  ) {
    return res.status(400).json({
      message:
        'Valid first name, last name, email and a password of 8-72 characters are required',
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const sql = `
      INSERT INTO users
        (first_name, last_name, email, password_hash, phone)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        first_name.trim(),
        last_name.trim(),
        normalisedEmail,
        passwordHash,
        normalisedPhone,
      ],
      (error, result) => {
        if (error) {
          if (error.code === 'ER_DUP_ENTRY') {
            return res
              .status(409)
              .json({ message: 'An account with this email already exists' });
          }

          console.error(error);
          return res.status(500).json({ message: 'Database error' });
        }

        return res.status(201).json({
          message: 'Register successful',
          user: {
            id: result.insertId,
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            email: normalisedEmail,
            phone: normalisedPhone,
          },
        });
      }
    );
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const normalisedEmail =
    typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!isValidEmail(normalisedEmail) || typeof password !== 'string' || !password) {
    return res
      .status(400)
      .json({ message: 'Valid email and password are required' });
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not configured');
    return res.status(500).json({ message: 'Server error' });
  }

  const sql = `
    SELECT id, first_name, last_name, email, password_hash, role
    FROM users
    WHERE email = ?
  `;

  db.query(sql, [normalisedEmail], async (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    if (results.length === 0) {
      return res
        .status(401)
        .json({ message: 'Invalid email or password' });
    }

    const user = results[0];

    try {
      const isMatch = await bcrypt.compare(password, user.password_hash);

      if (!isMatch) {
        return res
          .status(401)
          .json({ message: 'Invalid email or password' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      return res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (compareError) {
      console.error(compareError);
      return res.status(500).json({ message: 'Server error' });
    }
  });
});

module.exports = router;
