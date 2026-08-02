import { useEffect, useState } from "react";
import api from "../api/axios";


function AdminBookings(){


    const [bookings,setBookings] = useState([]);



    useEffect(()=>{


        const fetchBookings = async()=>{


            try{


                const response = await api.get(
                    "/bookings"
                );


                setBookings(response.data);



            }catch(error){

                console.error(error);

            }


        };


        fetchBookings();


    },[]);

    const updateBookingStatus = async (id, status) => {


        try {


            await api.put(
                `/bookings/${id}/status`,
                {
                    status
                }
            );


            alert(
                `Booking ${status}`
            );


            setBookings(
                bookings.map(
                    booking =>
                        booking.id === id
                        ?
                        {
                            ...booking,
                            status: status
                        }
                        :
                        booking
                )
            );


        } catch(error) {


            console.error(error);

            alert("Update failed");


        }


    };



    return (

        <div className="container mt-5">


            <h2 className="mb-4">
                Booking Management
            </h2>



            <table className="table table-striped table-bordered">


                <thead className="table-dark">

                    <tr>

                        <th>No.</th>

                        <th>Restaurant</th>

                        <th>Date</th>

                        <th>Time</th>

                        <th>People</th>

                        <th>Status</th>

                        <th>Actions</th>

                    </tr>

                </thead>



                <tbody>


                {
                    bookings.map((booking, index)=>(


                        <tr key={booking.id}>


                            <td>
                                {index + 1}
                            </td>


                            <td>
                                {booking.restaurant_name}
                            </td>


                            <td>
                                {booking.booking_date}
                            </td>


                            <td>
                                {booking.booking_time}
                            </td>


                            <td>
                                {booking.number_of_people}
                            </td>


                            <td>
                                {booking.status}
                            </td>


                            <td>


                                <button

                                    className="btn btn-success btn-sm me-2"
                                    onClick={() =>
                                        updateBookingStatus(
                                            booking.id,
                                            "confirmed"
                                        )
                                    }

                                >
                                    Confirm
                                </button>


                                <button

                                    className="btn btn-danger btn-sm"

                                    onClick={() =>
                                        updateBookingStatus(
                                            booking.id,
                                            "cancelled"
                                        )
                                    }
                                >

                                    Cancel
                                </button>


                            </td>


                        </tr>


                    ))
                }


                </tbody>


            </table>


        </div>

    );

}


export default AdminBookings;