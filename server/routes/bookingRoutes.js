const express = require('express');

const db = require('../config/db');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');


const router = express.Router();


// Create booking
router.post('/',
    authMiddleware,
    (req,res)=>{

        console.log(req.body);
        const user_id = req.user.id;


        const {
            restaurant_id,
            booking_date,
            booking_time,
            number_of_people,
            special_request
        } = req.body;



        const sql = `
            INSERT INTO bookings
            (
                user_id,
                restaurant_id,
                booking_date,
                booking_time,
                number_of_people,
                special_request
            )
            VALUES (?,?,?,?,?,?)
        `;



        db.query(
            sql,
            [
                user_id,
                restaurant_id,
                booking_date,
                booking_time,
                number_of_people,
                special_request
            ],
            (err,result)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }



                res.status(201).json({

                    message:"Booking created",

                    booking_id:result.insertId

                });


            }
        );


    }
);

// Get current user's bookings

router.get('/my',
    authMiddleware,
    (req,res)=>{


        const user_id = req.user.id;


        const sql = `
        SELECT 
            bookings.id,
            restaurants.name AS restaurant_name,
            DATE_FORMAT(bookings.booking_date,'%Y-%m-%d') AS booking_date,
            bookings.booking_time,
            bookings.number_of_people,
            bookings.status,
            bookings.special_request

        FROM bookings

        JOIN restaurants
        ON bookings.restaurant_id = restaurants.id

        WHERE bookings.user_id = ?
    `;


        db.query(
            sql,
            [user_id],
            (err,results)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                res.json(results);


            }
        );


    }
);

// Admin get all bookings

router.get('/',
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const sql = `
            SELECT
                bookings.id,
                users.first_name,
                users.last_name,
                users.email,
                restaurants.name AS restaurant_name,
                bookings.booking_date,
                bookings.booking_time,
                bookings.number_of_people,
                bookings.status,
                bookings.special_request

            FROM bookings

            JOIN users
            ON bookings.user_id = users.id

            JOIN restaurants
            ON bookings.restaurant_id = restaurants.id

            ORDER BY bookings.created_at DESC
        `;


        db.query(
            sql,
            (err,results)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                res.json(results);


            }
        );


    }
);

// Cancel booking

router.delete('/:id',
    authMiddleware,
    (req, res) => {


        const bookingId = req.params.id;
        const userId = req.user.id;


        const sql = `
            UPDATE bookings
            SET status='cancelled'
            WHERE id=? AND user_id=?
        `;


        db.query(
            sql,
            [
                bookingId,
                userId
            ],
            (err, result) => {


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                if(result.affectedRows === 0){

                    return res.status(404).json({
                        message:"Booking not found"
                    });

                }


                res.json({
                    message:"Booking cancelled"
                });


            }
        );


    }
);

// Admin update booking status

router.put('/:id/status',
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const bookingId = req.params.id;

        const { status } = req.body;

        const allowedStatus=[
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];


        if(!allowedStatus.includes(status)){

            return res.status(400).json({
                message:"Invalid status"
            });

        }
        
        const sql = `
            UPDATE bookings
            SET status=?
            WHERE id=?
        `;


        db.query(
            sql,
            [
                status,
                bookingId
            ],
            (err,result)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                if(result.affectedRows===0){

                    return res.status(404).json({
                        message:"Booking not found"
                    });

                }


                res.json({

                    message:"Booking status updated"

                });


            }
        );


    }
);


module.exports = router;