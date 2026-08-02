const express = require('express');
const bcrypt = require('bcryptjs');

const db = require('../config/db');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Register API
router.post('/register', async (req, res) => {
    
    const {
        first_name,
        last_name,
        email,
        password,
        phone
    } = req.body;

    if (!first_name || !last_name || !email || !password) {

        return res.status(400).json({
            message: "First name, last name, email and password are required"
        });

    }

    try {

        // Encrypt password
        const password_hash = await bcrypt.hash(password, 10);


        // Insert user into database
        const sql = `
            INSERT INTO users
            (first_name, last_name, email, password_hash, phone)
            VALUES (?, ?, ?, ?, ?)
        `;


        db.query(
            sql,
            [
                first_name,
                last_name,
                email,
                password_hash,
                phone || null
            ],
            (err, result) => {

                if (err) {

                    console.log(err);

                    return res.status(500).json({
                        message: "Database error"
                    });

                }


                res.status(201).json({

                    message: "Register successful",

                    user:{
                        id: result.insertId,
                        first_name,
                        last_name,
                        email,
                        phone
                    }

                });


            }
        );


    } catch(error){

        res.status(500).json({
            message:"Server error"
        });

    }


});

// Login API
router.post('/login', async (req, res) => {

    const {
        email,
        password
    } = req.body;


    // Check input
    if (!email || !password) {

        return res.status(400).json({
            message: "Email and password are required"
        });

    }


    try {

        // Find user by email
        const sql = `
            SELECT * FROM users 
            WHERE email = ?
        `;


        db.query(sql, [email], async (err, results) => {


            if (err) {

                console.log(err);

                return res.status(500).json({
                    message:"Database error"
                });

            }


            // User not found
            if (results.length === 0) {

                return res.status(401).json({
                    message:"Invalid email or password"
                });

            }


            const user = results[0];


            // Compare password
            const isMatch = await bcrypt.compare(
                password,
                user.password_hash
            );


            if (!isMatch) {

                return res.status(401).json({
                    message:"Invalid email or password"
                });

            }


            // Create JWT token
            const token = jwt.sign(

                {
                    id:user.id,
                    email:user.email,
                    role:user.role
                },

                process.env.JWT_SECRET,

                {
                    expiresIn: process.env.JWT_EXPIRE
                }

            );


            res.json({

                message:"Login successful",

                token,

                user:{
                    id:user.id,
                    first_name:user.first_name,
                    last_name:user.last_name,
                    email:user.email,
                    role:user.role
                }

            });


        });


    } catch(error) {

        console.log(error);

        res.status(500).json({
            message:"Server error"
        });

    }


});


module.exports = router;
