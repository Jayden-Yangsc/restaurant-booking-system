const express = require('express');

const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  isNonEmptyString,
  isValidHttpUrl,
  isValidTime,
  optionalString,
  parsePositiveInteger,
} = require('../utils/validation');

const router = express.Router();

function validateRestaurant(body) {
  const restaurant = {
    name: typeof body?.name === 'string' ? body.name.trim() : '',
    description: optionalString(body?.description, 2000),
    address: typeof body?.address === 'string' ? body.address.trim() : '',
    phone: optionalString(body?.phone, 30),
    website: optionalString(body?.website, 500),
    image_url: optionalString(body?.image_url, 1000),
    opening_time: optionalString(body?.opening_time, 8),
    closing_time: optionalString(body?.closing_time, 8),
    capacity: parsePositiveInteger(body?.capacity, 10000),
  };

  const isValid =
    isNonEmptyString(restaurant.name, 150) &&
    isNonEmptyString(restaurant.address, 255) &&
    restaurant.description !== undefined &&
    restaurant.phone !== undefined &&
    restaurant.website !== undefined &&
    restaurant.image_url !== undefined &&
    isValidHttpUrl(restaurant.website) &&
    isValidHttpUrl(restaurant.image_url) &&
    (restaurant.opening_time === null || isValidTime(restaurant.opening_time)) &&
    (restaurant.closing_time === null || isValidTime(restaurant.closing_time)) &&
    restaurant.capacity !== null;

  return isValid ? restaurant : null;
}

router.get('/', (req, res) => {
  const sql = `
    SELECT
      id, name, description, address, phone, website, image_url,
      opening_time, closing_time, capacity, created_at, updated_at
    FROM restaurants
    ORDER BY name
  `;

  db.query(sql, (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    return res.json(results);
  });
});

router.get('/:id', (req, res) => {
  const restaurantId = parsePositiveInteger(req.params.id);

  if (!restaurantId) {
    return res.status(400).json({ message: 'Invalid restaurant id' });
  }

  const sql = `
    SELECT
      id, name, description, address, phone, website, image_url,
      opening_time, closing_time, capacity, created_at, updated_at
    FROM restaurants
    WHERE id = ?
  `;

  db.query(sql, [restaurantId], (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Database error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    return res.json(results[0]);
  });
});

router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const restaurant = validateRestaurant(req.body);

  if (!restaurant) {
    return res.status(400).json({ message: 'Invalid restaurant details' });
  }

  const sql = `
    INSERT INTO restaurants
      (name, description, address, phone, website, image_url,
       opening_time, closing_time, capacity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      restaurant.name,
      restaurant.description,
      restaurant.address,
      restaurant.phone,
      restaurant.website,
      restaurant.image_url,
      restaurant.opening_time,
      restaurant.closing_time,
      restaurant.capacity,
    ],
    (error, result) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Database error' });
      }

      return res.status(201).json({
        message: 'Restaurant created',
        id: result.insertId,
      });
    }
  );
});

router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const restaurantId = parsePositiveInteger(req.params.id);
  const restaurant = validateRestaurant(req.body);

  if (!restaurantId || !restaurant) {
    return res.status(400).json({ message: 'Invalid restaurant details' });
  }

  const sql = `
    UPDATE restaurants
    SET
      name = ?,
      description = ?,
      address = ?,
      phone = ?,
      website = ?,
      image_url = ?,
      opening_time = ?,
      closing_time = ?,
      capacity = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      restaurant.name,
      restaurant.description,
      restaurant.address,
      restaurant.phone,
      restaurant.website,
      restaurant.image_url,
      restaurant.opening_time,
      restaurant.closing_time,
      restaurant.capacity,
      restaurantId,
    ],
    (error, result) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Database error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }

      return res.json({ message: 'Restaurant updated' });
    }
  );
});

router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const restaurantId = parsePositiveInteger(req.params.id);

  if (!restaurantId) {
    return res.status(400).json({ message: 'Invalid restaurant id' });
  }

  db.query(
    'DELETE FROM restaurants WHERE id = ?',
    [restaurantId],
    (error, result) => {
      if (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({
            message: 'Restaurant cannot be deleted while bookings reference it',
          });
        }

        console.error(error);
        return res.status(500).json({ message: 'Database error' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }

      return res.json({ message: 'Restaurant deleted' });
    }
  );
});

module.exports = router;
