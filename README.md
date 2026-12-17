# Restaurant Booking System

[![CI](https://github.com/Jayden-Yangsc/restaurant-booking-system/actions/workflows/ci.yml/badge.svg)](https://github.com/Jayden-Yangsc/restaurant-booking-system/actions/workflows/ci.yml)

A full-stack restaurant reservation platform built with **React, Node.js,
Express and MySQL**. The application supports customer accounts, restaurant
browsing, booking management and a separate administrator workflow for managing
restaurants and reservations.

## Features

### Customer

- Register and sign in with JWT-based authentication
- Browse restaurants and view restaurant details
- Create a booking with date, time, party size and special requests
- View personal booking history
- Cancel an existing booking

### Administrator

- View dashboard statistics for users, restaurants and bookings
- Create, update and delete restaurants
- View all customer bookings
- Update booking status: `pending`, `confirmed`, `cancelled` or `completed`

### Security and data handling

- Passwords are hashed with bcrypt before storage
- Protected API routes verify JWTs
- Administrator routes enforce role-based access control
- SQL statements use parameterised queries
- Database constraints enforce unique emails, valid booking references and
  positive capacity/party-size values
- API inputs are validated before database queries
- CORS only allows the configured frontend origin
- Request bodies are size-limited and internal errors are not exposed to clients

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Bootstrap, Axios |
| Backend | Node.js, Express, JWT, bcryptjs, dotenv, CORS |
| Database | MySQL 8, mysql2 |
| Tools | Git, GitHub, Postman, MySQL Workbench |

## Project Structure

```text
restaurant-booking-system/
├── client/                  # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── api/             # Axios configuration and JWT interceptor
│       ├── components/      # Shared UI and route protection
│       └── pages/           # Customer and administrator pages
├── .github/workflows/       # Continuous integration
├── docs/
│   └── database.md          # Database design and relationships
├── server/                  # Node.js + Express backend
│   ├── config/              # MySQL connection
│   ├── database/
│   │   ├── schema.sql       # Database and table creation script
│   │   └── seed.sql         # Optional fictional sample restaurants
│   ├── middleware/          # Authentication and admin authorisation
│   ├── routes/              # Auth, restaurant, booking and admin APIs
│   ├── tests/               # Node.js unit tests
│   ├── utils/               # Validation and booking rules
│   ├── .env.example         # Environment variable template
│   ├── app.js
│   └── server.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MySQL 8.0+

### 1. Clone the repository

```bash
git clone https://github.com/Jayden-Yangsc/restaurant-booking-system.git
cd restaurant-booking-system
```

### 2. Create the database

Run the schema script from the repository root:

```bash
mysql -u root -p < server/database/schema.sql
```

Optional: add three fictional sample restaurants for local development:

```bash
mysql -u root -p < server/database/seed.sql
```

The schema script creates the `restaurant_booking_system` database if it does
not already exist. It does not drop existing tables or data.

### 3. Configure and start the backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

On Windows PowerShell, copy the environment template with:

```powershell
Copy-Item .env.example .env
```

Update `server/.env` with your local MySQL credentials and a long random JWT
secret:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=restaurant_booking_system

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d

PORT=5000
CLIENT_ORIGIN=http://localhost:5173
BOOKING_TIMEZONE=Australia/Adelaide
```

The API runs at <http://localhost:5000>. Opening that address should return
`Restaurant Booking API is running`.

### 4. Start the frontend

Open a second terminal from the repository root:

```bash
cd client
npm install
npm run dev
```

The frontend runs at <http://localhost:5173>. To point it at a different API
address, copy `client/.env.example` to `client/.env` and update
`VITE_API_BASE_URL`.

## Creating an Administrator Account

No administrator password is included in the seed data. To create an admin:

1. Register a normal account through the application.
2. Promote that account in MySQL:

```sql
USE restaurant_booking_system;

UPDATE users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

3. Sign out and sign in again so the new JWT contains the admin role.

## API Overview

All endpoints below are relative to `http://localhost:5000`.

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a customer account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT |

### Restaurants

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/restaurants` | Public | List restaurants |
| `GET` | `/api/restaurants/:id` | Public | Get one restaurant |
| `POST` | `/api/restaurants` | Admin | Create a restaurant |
| `PUT` | `/api/restaurants/:id` | Admin | Update a restaurant |
| `DELETE` | `/api/restaurants/:id` | Admin | Delete a restaurant |

### Bookings

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/bookings` | User | Create a booking |
| `GET` | `/api/bookings/my` | User | List the current user's bookings |
| `DELETE` | `/api/bookings/:id` | User | Cancel one of the current user's bookings |
| `GET` | `/api/bookings` | Admin | List all bookings |
| `PUT` | `/api/bookings/:id/status` | Admin | Update a booking status |

### Administration

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Admin | Get user, restaurant and booking totals |

Protected requests must include the JWT returned by the login endpoint:

```http
Authorization: Bearer <token>
```

## Booking Rules

- Each booking is allocated a **two-hour seating**.
- Bookings must be in the future in the configured `BOOKING_TIMEZONE`
  (defaults to `Australia/Adelaide`).
- Party size must be between 1 and 20 and cannot exceed restaurant capacity.
- When opening hours are published, the full two-hour seating must fit within
  those hours. Overnight hours such as `17:00`-`01:00` are supported.
- Pending and confirmed bookings count towards capacity. Overlapping bookings
  cannot exceed the restaurant's total capacity.
- A customer cannot create two active bookings for the same restaurant, date
  and time.
- Capacity checks and booking creation run in a database transaction, with the
  restaurant row locked to prevent concurrent requests from overbooking.
- Customers can cancel only their own future pending or confirmed bookings.
- Booking statuses follow controlled transitions:
  `pending -> confirmed -> completed`, with cancellation available from
  `pending` or `confirmed`. Cancelled and completed bookings are final.

## Database Design

The database contains three core tables:

- `users` — customer and administrator accounts
- `restaurants` — restaurant profile, opening hours and capacity
- `bookings` — reservations linking one user to one restaurant

See [`docs/database.md`](docs/database.md) for the full field list,
relationships and integrity rules. The executable definition is in
[`server/database/schema.sql`](server/database/schema.sql).

## Testing and Continuous Integration

Backend unit tests use the built-in Node.js test runner and cover input
validation, opening-hours rules, future-booking checks and booking status
transitions:

```bash
cd server
npm test
```

Frontend checks:

```bash
cd client
npm run lint
npm run build
```

GitHub Actions runs on every push to `main` and on pull requests. It runs the
backend tests, lints and builds the frontend, and applies the MySQL schema and
seed scripts twice against MySQL 8.4 to verify that database setup is repeatable
without duplicating the sample restaurants.

## Future Improvements

- Add table-level allocation instead of whole-restaurant capacity
- Add login rate limiting and security headers
- Add API integration tests against a disposable MySQL database
- Add frontend component tests
- Containerise the application with Docker
- Deploy the frontend, API and database for a public live demo
- Add email booking confirmations and calendar availability

## Author

**Shuaichen Yang**

Master of Information Technology (Cyber Security), Australia
