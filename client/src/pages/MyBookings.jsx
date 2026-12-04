import { useEffect, useState } from "react";
import api from "../api/axios";



function MyBookings(){


    const [bookings,setBookings] = useState([]);

    const [loading,setLoading] = useState(true);



    useEffect(()=>{


        const fetchBookings = async()=>{


            try{


                const response = await api.get(
                    "/bookings/my"
                );

                console.log(response.data);
                setBookings(response.data);


            }
            catch(error){

                console.log(error);

            }
            finally{

                setLoading(false);

            }


        };


        fetchBookings();


    },[]);




    const cancelBooking = async(id)=>{


        try{


            await api.delete(
                `/bookings/${id}`
            );


            alert(
                "Booking cancelled"
            );


            // refresh list

            setBookings(
                bookings.map(
                    booking =>
                    booking.id === id
                    ?
                    {
                        ...booking,
                        status:"cancelled"
                    }
                    :
                    booking
                )
            );


        }
        catch(error){

            console.log(error);

        }


    };




    if(loading){

        return <h2>Loading...</h2>;

    }



    return (

    <div className="container mt-5">


        <h1 className="text-center mb-4">
            My Bookings
        </h1>



        {
            bookings.length === 0 ?

            (

                <div className="alert alert-info text-center">

                    No bookings found

                </div>

            )

            :

            (

                <div className="row">


                {
                    bookings.map((booking)=>(


                        <div
                            className="col-md-6 mb-4"
                            key={booking.id}
                        >


                            <div className="card shadow h-100">


                                <div className="card-body">


                                    <h3 className="card-title">

                                        {booking.restaurant_name}

                                    </h3>


                                    <hr/>


                                    <p>

                                        📅 
                                        <strong>
                                            Date:
                                        </strong>

                                        {" "}
                                        {
                                            new Date(
                                                booking.booking_date
                                            )
                                            .toLocaleDateString()
                                        }

                                    </p>



                                    <p>

                                        ⏰
                                        <strong>
                                            Time:
                                        </strong>

                                        {" "}
                                        {booking.booking_time}

                                    </p>



                                    <p>

                                        👥
                                        <strong>
                                            Guests:
                                        </strong>

                                        {" "}
                                        {booking.number_of_people}

                                    </p>



                                    <p>

                                        <strong>
                                            Status:
                                        </strong>

                                        {" "}

                                        <span
                                            className={
                                                booking.status === "cancelled"
                                                ?
                                                "badge bg-danger"
                                                :
                                                "badge bg-success"
                                            }
                                        >

                                            {booking.status}

                                        </span>

                                    </p>



                                    <p>

                                        📝
                                        <strong>
                                            Request:
                                        </strong>

                                        {" "}
                                        {booking.special_request ||
                                        "None"}

                                    </p>




                                    {
                                        booking.status !== "cancelled"
                                        &&
                                        (

                                        <button

                                            className="btn btn-danger"

                                            onClick={() =>
                                                cancelBooking(
                                                    booking.id
                                                )
                                            }

                                        >

                                            Cancel Booking

                                        </button>

                                        )
                                    }


                                </div>


                            </div>


                        </div>


                    ))
                }


                </div>

            )

        }



    </div>

    );


}


export default MyBookings;