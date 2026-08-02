const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const db = require('../config/db');


const router = express.Router();


// Get all restaurants
router.get('/', (req,res)=>{


    const sql = `
        SELECT * FROM restaurants
    `;


    db.query(sql,(err,results)=>{


        if(err){

            console.log(err);

            return res.status(500).json({
                message:"Database error"
            });

        }


        res.json(results);


    });
});

// Get restaurant by id
router.get('/:id', (req, res) => {


    const restaurantId = req.params.id;


    const sql = `
        SELECT * FROM restaurants
        WHERE id = ?
    `;


    db.query(sql, [restaurantId], (err, results) => {


        if(err){

            console.log(err);

            return res.status(500).json({
                message:"Database error"
            });

        }


        if(results.length === 0){

            return res.status(404).json({
                message:"Restaurant not found"
            });

        }


        res.json(results[0]);


    });


});

// Create restaurant (Admin only)

router.post('/',
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const {
            name,
            description,
            address,
            phone,
            website,
            image_url,
            opening_time,
            closing_time,
            capacity
        } = req.body;



        const sql = `
            INSERT INTO restaurants
            (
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
            VALUES (?,?,?,?,?,?,?,?,?)
        `;


        db.query(
            sql,
            [
                name,
                description,
                address,
                phone,
                website,
                image_url,
                opening_time,
                closing_time,
                capacity
            ],
            (err,result)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                res.status(201).json({

                    message:"Restaurant created",

                    id:result.insertId

                });


            }
        );


    }
);

// Update restaurant (Admin only)
router.put('/:id',
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const restaurantId = req.params.id;


        const {
            name,
            description,
            address,
            phone,
            website,
            image_url,
            opening_time,
            closing_time,
            capacity
        } = req.body;



        const sql = `
            UPDATE restaurants
            SET
                name=?,
                description=?,
                address=?,
                phone=?,
                website=?,
                image_url=?,
                opening_time=?,
                closing_time=?,
                capacity=?
            WHERE id=?
        `;



        db.query(
            sql,
            [
                name,
                description,
                address,
                phone,
                website,
                image_url,
                opening_time,
                closing_time,
                capacity,
                restaurantId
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
                        message:"Restaurant not found"
                    });

                }



                res.json({

                    message:"Restaurant updated"

                });


            }
        );


    }
);

// Delete restaurant (Admin only)

router.delete('/:id',
    authMiddleware,
    adminMiddleware,
    (req,res)=>{


        const restaurantId = req.params.id;


        const sql = `
            DELETE FROM restaurants
            WHERE id = ?
        `;


        db.query(
            sql,
            [restaurantId],
            (err,result)=>{


                if(err){

                    console.log(err);

                    return res.status(500).json({
                        message:"Database error"
                    });

                }


                if(result.affectedRows === 0){

                    return res.status(404).json({
                        message:"Restaurant not found"
                    });

                }


                res.json({

                    message:"Restaurant deleted"

                });


            }
        );


    }
);

module.exports = router;