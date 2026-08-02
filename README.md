# Restaurant Booking System

A full-stack restaurant booking system built with React, Node.js, Express.js and MySQL.

This project provides a complete restaurant reservation platform with user authentication, restaurant management, booking management and an admin dashboard.

---

## Features

### User Features
- User registration and login
- JWT-based authentication
- Browse available restaurants
- View restaurant details
- Create restaurant bookings
- View personal booking history
- Cancel bookings

### Admin Features
- Admin dashboard
- Restaurant management
- Add new restaurants
- Edit restaurant information
- Delete restaurants
- Manage restaurant data

---

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Bootstrap
- Axios

### Backend

- Node.js
- Express.js
- JWT Authentication
- bcrypt.js
- RESTful API

### Database

- MySQL

### Development Tools

- Visual Studio Code
- Postman
- MySQL Workbench
- Git & GitHub

---

## Project Structure

```text
restaurant-booking-system
│
├── client
│   ├── React frontend
│   ├── Components
│   ├── Pages
│   └── Assets
│
├── server
│   ├── Express backend
│   ├── API routes
│   ├── Database connection
│   └── Authentication middleware
│
└── README.md

## Database Design

The system uses MySQL with three main tables:

### Users

Stores user account information.

Fields include:

- id
- first_name
- last_name
- email
- password_hash
- phone
- role
- created_at

---

### Restaurants

Stores restaurant information.

Fields include:

- id
- name
- description
- address
- phone
- website
- image_url
- opening_time
- closing_time
- capacity

---

### Bookings

Stores reservation information.

Fields include:

- id
- user_id
- restaurant_id
- booking_date
- booking_time
- number_of_people
- status
- special_request
- created_at

---

## API Endpoints

### Authentication

Register user:

```http
POST /api/auth/register
```

Login user:

```http
POST /api/auth/login
```

---

### Restaurants

Get all restaurants:

```http
GET /api/restaurants
```

Create restaurant:

```http
POST /api/restaurants
```

Update restaurant:

```http
PUT /api/restaurants/:id
```

Delete restaurant:

```http
DELETE /api/restaurants/:id
```

---

### Bookings

Create booking:

```http
POST /api/bookings
```

Get user bookings:

```http
GET /api/bookings/my
```

Cancel booking:

```http
PUT /api/bookings/:id/cancel
```

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/your-username/restaurant-booking-system.git
```

---

# Backend Setup

Go to server folder:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create environment file:

```
.env
```

Example:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=restaurant_booking_system
JWT_SECRET=your_secret_key
PORT=5000
```

Start backend server:

```bash
npm run dev
```

Backend runs on:

```
http://localhost:5000
```

---

# Frontend Setup

Go to client folder:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start React application:

```bash
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## Screenshots

Add screenshots of the application here.

Example:

```
screenshots
│
├── home.png
├── login.png
├── restaurant.png
└── dashboard.png
```

---

## Future Improvements

Possible future improvements:

- Online payment integration
- Email booking confirmation
- Restaurant availability calendar
- Advanced search and filtering
- Cloud deployment
- Docker containerisation

---

## Author

Shuaichen Yang

Master of Information Technology (Cyber Security)

Australia