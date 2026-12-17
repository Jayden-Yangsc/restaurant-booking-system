require('dotenv').config();

const mysql = require('mysql2');

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify the configuration at startup without logging credentials.
db.getConnection((error, connection) => {
  if (error) {
    console.error(
      `Database connection failed: ${error.code || error.message}`
    );
    return;
  }

  connection.release();
  console.log('MySQL connected successfully');
});

module.exports = db;
