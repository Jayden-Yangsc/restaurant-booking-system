const express = require("express");
const router = express.Router();

const db = require('../config/db');

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");



router.get(
    "/stats",
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const sql = `

            SELECT

            (SELECT COUNT(*) FROM users) AS users,

            (SELECT COUNT(*) FROM restaurants) AS restaurants,

            (SELECT COUNT(*) FROM bookings) AS bookings,

            (
                SELECT COUNT(*)
                FROM bookings
                WHERE status='pending'
            ) AS pendingBookings

        `;



        db.query(
            sql,
            (err,result)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                res.json(result[0]);


            }
        );


    }
);



module.exports = router;