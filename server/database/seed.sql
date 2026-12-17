-- Optional sample data for local development and demonstrations.
--
-- Usage (after schema.sql):
--   mysql -u root -p < server/database/seed.sql
--
-- The restaurant names below are fictional sample data. No user account or
-- password is seeded. Register through the application first, then promote
-- that account to admin with the SQL shown in the README if required.

USE restaurant_booking_system;

INSERT INTO restaurants (
    name,
    description,
    address,
    phone,
    website,
    image_url,
    opening_time,
    closing_time,
    capacity
)
SELECT
    'Sample Bistro',
    'A fictional neighbourhood bistro used for local development.',
    '100 Example Street, Adelaide SA 5000',
    '(08) 7000 0001',
    NULL,
    NULL,
    '11:00:00',
    '22:00:00',
    60
WHERE NOT EXISTS (
    SELECT 1 FROM restaurants WHERE name = 'Sample Bistro'
);

INSERT INTO restaurants (
    name,
    description,
    address,
    phone,
    website,
    image_url,
    opening_time,
    closing_time,
    capacity
)
SELECT
    'Demo Noodle House',
    'A fictional casual dining restaurant used for local development.',
    '200 Example Road, Adelaide SA 5000',
    '(08) 7000 0002',
    NULL,
    NULL,
    '10:30:00',
    '21:30:00',
    45
WHERE NOT EXISTS (
    SELECT 1 FROM restaurants WHERE name = 'Demo Noodle House'
);

INSERT INTO restaurants (
    name,
    description,
    address,
    phone,
    website,
    image_url,
    opening_time,
    closing_time,
    capacity
)
SELECT
    'Portfolio Grill',
    'A fictional grill restaurant used to demonstrate booking workflows.',
    '300 Example Avenue, Adelaide SA 5000',
    '(08) 7000 0003',
    NULL,
    NULL,
    '17:00:00',
    '23:00:00',
    80
WHERE NOT EXISTS (
    SELECT 1 FROM restaurants WHERE name = 'Portfolio Grill'
);
