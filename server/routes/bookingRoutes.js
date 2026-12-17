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
const {
  BOOKING_DURATION_MINUTES,
  MAX_PARTY_SIZE,
  canTransitionStatus,
  isFutureBooking,
  isWithinOpeningHours,
} = require('../utils/bookingRules');

const router = express.Router();
const ALLOWED_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];
const BOOKING_TIME_ZONE = process.env.BOOKING_TIMEZONE || 'Australia/Adelaide';

class BookingError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

router.post('/', authMiddleware, async (req, res) => {
  const restaurantId = parsePositiveInteger(req.body?.restaurant_id);
  const numberOfPeople = parsePositiveInteger(
    req.body?.number_of_people,
    MAX_PARTY_SIZE
  );
  const bookingDate = req.body?.booking_date;
  const bookingTime = req.body?.booking_time;
  const specialRequest = optionalString(req.body?.special_request, 1000);

  if (
    !restaurantId ||
    !isValidDate(bookingDate) ||
    !isValidTime(bookingTime) ||
    !numberOfPeople ||
    specialRequest === undefined
  ) {
    return res.status(400).json({
      message: `Invalid booking details. Party size must be between 1 and ${MAX_PARTY_SIZE}.`,
    });
  }

  if (!isFutureBooking(bookingDate, bookingTime, BOOKING_TIME_ZONE)) {
    return res
      .status(400)
      .json({ message: 'Booking date and time must be in the future' });
  }

  const connection = await db.promise().getConnection();

  try {
    await connection.beginTransaction();

    // Locking the restaurant row serialises capacity checks for concurrent
    // bookings at the same restaurant.
    const [restaurants] = await connection.query(
      `
        SELECT id, opening_time, closing_time, capacity
        FROM restaurants
        WHERE id = ?
        FOR UPDATE
      `,
      [restaurantId]
    );

    if (restaurants.length === 0) {
      throw new BookingError(404, 'Restaurant not found');
    }

    const restaurant = restaurants[0];

    if (numberOfPeople > restaurant.capacity) {
      throw new BookingError(
        400,
        'Party size exceeds the restaurant capacity'
      );
    }

    if (
      !isWithinOpeningHours(
        bookingTime,
        restaurant.opening_time,
        restaurant.closing_time
      )
    ) {
      throw new BookingError(
        400,
        `Booking must fit within opening hours and allow ${BOOKING_DURATION_MINUTES} minutes for the seating`
      );
    }

    const [duplicates] = await connection.query(
      `
        SELECT id
        FROM bookings
        WHERE user_id = ?
          AND restaurant_id = ?
          AND booking_date = ?
          AND booking_time = ?
          AND status IN ('pending', 'confirmed')
        LIMIT 1
      `,
      [req.user.id, restaurantId, bookingDate, bookingTime]
    );

    if (duplicates.length > 0) {
      throw new BookingError(
        409,
        'You already have an active booking at this restaurant and time'
      );
    }

    const [capacityRows] = await connection.query(
      `
        SELECT COALESCE(SUM(number_of_people), 0) AS booked_people
        FROM bookings
        WHERE restaurant_id = ?
          AND status IN ('pending', 'confirmed')
          AND booking_date BETWEEN DATE_SUB(?, INTERVAL 1 DAY)
                               AND DATE_ADD(?, INTERVAL 1 DAY)
          AND ABS(
            TIMESTAMPDIFF(
              MINUTE,
              TIMESTAMP(booking_date, booking_time),
              TIMESTAMP(?, ?)
            )
          ) < ?
      `,
      [
        restaurantId,
        bookingDate,
        bookingDate,
        bookingDate,
        bookingTime,
        BOOKING_DURATION_MINUTES,
      ]
    );

    const bookedPeople = Number(capacityRows[0].booked_people);
    const remainingCapacity = restaurant.capacity - bookedPeople;

    if (numberOfPeople > remainingCapacity) {
      throw new BookingError(
        409,
        remainingCapacity > 0
          ? `Only ${remainingCapacity} seat(s) remain for this time`
          : 'This restaurant is fully booked for the selected time'
      );
    }

    const [result] = await connection.query(
      `
        INSERT INTO bookings
          (user_id, restaurant_id, booking_date, booking_time,
           number_of_people, special_request)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        req.user.id,
        restaurantId,
        bookingDate,
        bookingTime,
        numberOfPeople,
        specialRequest,
      ]
    );

    await connection.commit();

    return res.status(201).json({
      message: 'Booking created',
      booking_id: result.insertId,
      status: 'pending',
      duration_minutes: BOOKING_DURATION_MINUTES,
    });
  } catch (error) {
    await connection.rollback();

    if (error instanceof BookingError) {
      return res.status(error.status).json({ message: error.message });
    }

    console.error(error);
    return res.status(500).json({ message: 'Database error' });
  } finally {
    connection.release();
  }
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

router.delete('/:id', authMiddleware, async (req, res) => {
  const bookingId = parsePositiveInteger(req.params.id);

  if (!bookingId) {
    return res.status(400).json({ message: 'Invalid booking id' });
  }

  try {
    const [bookings] = await db.promise().query(
      `
        SELECT
          id,
          DATE_FORMAT(booking_date, '%Y-%m-%d') AS booking_date,
          booking_time,
          status
        FROM bookings
        WHERE id = ? AND user_id = ?
      `,
      [bookingId, req.user.id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookings[0];

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(409).json({
        message: `A ${booking.status} booking cannot be cancelled`,
      });
    }

    if (
      !isFutureBooking(
        booking.booking_date,
        booking.booking_time,
        BOOKING_TIME_ZONE
      )
    ) {
      return res
        .status(409)
        .json({ message: 'Past bookings cannot be cancelled' });
    }

    const [result] = await db.promise().query(
      `
        UPDATE bookings
        SET status = 'cancelled'
        WHERE id = ? AND user_id = ?
          AND status IN ('pending', 'confirmed')
      `,
      [bookingId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(409)
        .json({ message: 'Booking can no longer be cancelled' });
    }

    return res.json({ message: 'Booking cancelled' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Database error' });
  }
});

router.put('/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  const bookingId = parsePositiveInteger(req.params.id);
  const { status } = req.body || {};

  if (!bookingId || !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid booking status' });
  }

  try {
    const [bookings] = await db.promise().query(
      'SELECT id, status FROM bookings WHERE id = ?',
      [bookingId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const currentStatus = bookings[0].status;

    if (!canTransitionStatus(currentStatus, status)) {
      return res.status(409).json({
        message: `Booking status cannot change from ${currentStatus} to ${status}`,
      });
    }

    await db.promise().query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, bookingId]
    );

    return res.json({ message: 'Booking status updated' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Database error' });
  }
});

module.exports = router;
