import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";


function Booking() {

    const { id } = useParams();

    const navigate = useNavigate();


    const [formData, setFormData] = useState({

        booking_date:"",
        booking_time:"",
        number_of_people:"",
        special_request:""

    });



    const handleChange = (e)=>{

        setFormData({

            ...formData,

            [e.target.name]: e.target.value

        });

    };



    const handleSubmit = async(e)=>{

        e.preventDefault();
        const year = formData.booking_date.split("-")[0];


        if(year.length !== 4){

            alert("Invalid year format");

            return;

        }


        try {


            const response = await api.post(
                "/bookings",
                {

                    restaurant_id:id,

                    booking_date:
                    formData.booking_date,

                    booking_time:
                    formData.booking_time,

                    number_of_people:
                    formData.number_of_people,

                    special_request:
                    formData.special_request

                }
            );




            alert("Booking successful");


            navigate("/my-bookings");


        }
        catch(error){

            console.error(error);

            alert(
                error.response?.data?.message ||
                "Booking failed"
            );

        }


    };



    return (

    <div className="container mt-5">


        <div className="card shadow mx-auto"
            style={{maxWidth:"600px"}}>

            <div className="card-body">
                <h1 className="text-center mb-4">
                    Make a Booking
                </h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">


                        <label className="form-label">

                            Booking Date

                        </label>


                        <input
                            type="date"
                            className="form-control"
                            name="booking_date"
                            value={formData.booking_date}
                            onChange={handleChange}
                            min={new Date().toLocaleDateString("en-CA")}
                            required
                        />


                    </div>



                    <div className="mb-3">


                        <label className="form-label">

                            Booking Time

                        </label>


                        <input

                            type="time"

                            className="form-control"

                            name="booking_time"

                            value={formData.booking_time}

                            onChange={handleChange}

                            required

                        />


                    </div>




                    <div className="mb-3">


                        <label className="form-label">

                            Number of People

                        </label>


                        <input

                            type="number"

                            className="form-control"

                            name="number_of_people"

                            value={formData.number_of_people}

                            onChange={handleChange}

                            min="1"

                            max="20"

                            required

                        />


                    </div>

                    <div className="mb-3">


                        <label className="form-label">

                            Special Request

                        </label>


                        <textarea

                            className="form-control"

                            rows="3"

                            name="special_request"

                            value={formData.special_request}

                            onChange={handleChange}

                            placeholder="Window seat, birthday, etc."
                            maxLength="1000"

                        />


                    </div>




                    <button

                        className="btn btn-primary w-100"

                        type="submit"
                    >

                        Confirm Booking

                    </button>

                    <p className="text-muted small mt-3 mb-0">
                        Each booking is allocated a two-hour seating. Availability
                        is checked against the restaurant capacity when you submit.
                    </p>



                </form>



            </div>


        </div>


    </div>

    );


}


export default Booking;