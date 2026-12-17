const express = require('express');

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/stats', authMiddleware, adminMiddleware, (req, res) => {
  const sql = `
    SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM restaurants) AS restaurants,
      (SELECT COUNT(*) FROM bookings) AS bookings,
      (
        SELECT COUNT(*)
        FROM bookings
        WHERE status = 'pending'
      ) AS pendingBookings
  `;

  db.query(sql, (error, result) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    return res.json(result[0]);
  });
});

module.exports = router;
