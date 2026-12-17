# Database Design

The application uses MySQL 8 with three core tables. The executable schema is
maintained in [`server/database/schema.sql`](../server/database/schema.sql), and
optional fictional sample restaurants are provided in
[`server/database/seed.sql`](../server/database/seed.sql).

## Relationships

```text
users (1) ─────< bookings >───── (1) restaurants
```

- One user can create many bookings.
- One restaurant can receive many bookings.
- Each booking belongs to exactly one user and one restaurant.

## Tables

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `INT UNSIGNED` | Primary key, auto-increment |
| `first_name` | `VARCHAR(100)` | Required |
| `last_name` | `VARCHAR(100)` | Required |
| `email` | `VARCHAR(255)` | Required, unique |
| `password_hash` | `VARCHAR(255)` | bcrypt hash, never a plain-text password |
| `phone` | `VARCHAR(30)` | Optional |
| `role` | `ENUM('user', 'admin')` | Defaults to `user` |
| `created_at` | `TIMESTAMP` | Creation time |
| `updated_at` | `TIMESTAMP` | Last update time |

### `restaurants`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `INT UNSIGNED` | Primary key, auto-increment |
| `name` | `VARCHAR(150)` | Required |
| `description` | `TEXT` | Optional |
| `address` | `VARCHAR(255)` | Required |
| `phone` | `VARCHAR(30)` | Optional |
| `website` | `VARCHAR(500)` | Optional |
| `image_url` | `VARCHAR(1000)` | Optional |
| `opening_time` | `TIME` | Optional |
| `closing_time` | `TIME` | Optional |
| `capacity` | `INT UNSIGNED` | Required, must be greater than zero |
| `created_at` | `TIMESTAMP` | Creation time |
| `updated_at` | `TIMESTAMP` | Last update time |

### `bookings`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `INT UNSIGNED` | Primary key, auto-increment |
| `user_id` | `INT UNSIGNED` | Foreign key to `users.id` |
| `restaurant_id` | `INT UNSIGNED` | Foreign key to `restaurants.id` |
| `booking_date` | `DATE` | Required |
| `booking_time` | `TIME` | Required |
| `number_of_people` | `INT UNSIGNED` | Required, must be greater than zero |
| `status` | `ENUM('pending', 'confirmed', 'cancelled', 'completed')` | Defaults to `pending` |
| `special_request` | `TEXT` | Optional |
| `created_at` | `TIMESTAMP` | Creation time |
| `updated_at` | `TIMESTAMP` | Last update time |

## Integrity rules

- Email addresses are unique at the database level.
- Booking user and restaurant references are enforced with foreign keys.
- Referenced users and restaurants cannot be deleted while bookings point to
  them (`ON DELETE RESTRICT`), which preserves booking history.
- Restaurant capacity and booking party size must be positive.
- Indexes support lookups by user and by restaurant/date/status.

## Application-level booking rules

The API allocates two hours per booking, counts pending and confirmed bookings
towards restaurant capacity, rejects duplicate active bookings for the same
customer/restaurant/time, and performs the capacity check and insert inside a
transaction while locking the restaurant row.
