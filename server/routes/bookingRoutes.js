const express = require('express');

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  isValidDate,
  isValidTime,
  optionalString,
  parsePositiveInteger,
} = require('../utils/validation');

const router = express.Router();
const ALLOWED_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

router.post('/', authMiddleware, (req, res) => {
  const restaurantId = parsePositiveInteger(req.body?.restaurant_id);
  const numberOfPeople = parsePositiveInteger(req.body?.number_of_people, 100);
  const specialRequest = optionalString(req.body?.special_request, 1000);

  if (
    !restaurantId ||
    !isValidDate(req.body?.booking_date) ||
    !isValidTime(req.body?.booking_time) ||
    !numberOfPeople ||
    specialRequest === undefined
  ) {
    return res.status(400).json({ message: 'Invalid booking details' });
  }

  const sql = `
    INSERT INTO bookings
      (user_id, restaurant_id, booking_date, booking_time,
       number_of_people, special_request)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      req.user.id,
      restaurantId,
      req.body.booking_date,
      req.body.booking_time,
      numberOfPeople,
      specialRequest,
    ],
    (error, result) => {
      if (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
          return res.status(404).json({ message: 'Restaurant not found' });
        }

        console.error(error);
        return res.status(500).json({ message: 'Database error' });
      }

      return res.status(201).json({
        message: 'Booking created',
        booking_id: result.insertId,
      });
    }
  );
});

router.get('/my', authMiddleware, (req, res) => {
  const sql = `
    SELECT
      bookings.id,
      restaurants.name AS restaurant_name,
      DATE_FORMAT(bookings.booking_date, '%Y-%m-%d') AS booking_date,
      bookings.booking_time,
      bookings.number_of_people,
      bookings.status,
      bookings.special_request
    FROM bookings
    JOIN restaurants ON bookings.restaurant_id = restaurants.id
    WHERE bookings.user_id = ?
    ORDER BY bookings.booking_date DESC, bookings.booking_time DESC
  `;

  db.query(sql, [req.user.id], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    return res.json(results);
  });
});

router.get('/', authMiddleware, adminMiddleware, (req, res) => {
  const sql = `
    SELECT
      bookings.id,
      users.first_name,
      users.last_name,
      users.email,
      restaurants.name AS restaurant_name,
      DATE_FORMAT(bookings.booking_date, '%Y-%m-%d') AS booking_date,
      bookings.booking_time,
      bookings.number_of_people,
      bookings.status,
      bookings.special_request
    FROM bookings
    JOIN users ON bookings.user_id = users.id
    JOIN restaurants ON bookings.restaurant_id = restaurants.id
    ORDER BY bookings.created_at DESC
  `;

  db.query(sql, (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    return res.json(results);
  });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const bookingId = parsePositiveInteger(req.params.id);

  if (!bookingId) {
    return res.status(400).json({ message: 'Invalid booking id' });
  }

  const sql = `
    UPDATE bookings
    SET status = 'cancelled'
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [bookingId, req.user.id], (error, result) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    return res.json({ message: 'Booking cancelled' });
  });
});

router.put('/:id/status', authMiddleware, adminMiddleware, (req, res) => {
  const bookingId = parsePositiveInteger(req.params.id);
  const { status } = req.body || {};

  if (!bookingId || !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid booking status' });
  }

  db.query(
    'UPDATE bookings SET status = ? WHERE id = ?',
    [status, bookingId],
    (error, result) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Database error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      return res.json({ message: 'Booking status updated' });
    }
  );
});

module.exports = router;
