import { useEffect, useState } from "react";
import api from "../api/axios";


function Dashboard() {


    const [stats,setStats] = useState({

        users:0,
        restaurants:0,
        bookings:0,
        pendingBookings:0

    });



    useEffect(()=>{


        const fetchStats = async()=>{


            try{


                const response =
                await api.get("/admin/stats");


                setStats(response.data);


            }
            catch(error){

                console.error(error);

            }


        };


        fetchStats();


    },[]);




    return (


        <div className="container-fluid">


            <h1 className="mb-4">

                Admin Dashboard

            </h1>




            <div className="row g-4">



                <div className="col-lg-3 col-md-6">


                    <div className="card shadow h-100">


                        <div className="card-body text-center">


                            <h5 className="card-title">

                                Total Users

                            </h5>


                            <h2>

                                {stats.users}

                            </h2>


                        </div>


                    </div>


                </div>





                <div className="col-lg-3 col-md-6">


                    <div className="card shadow h-100">


                        <div className="card-body text-center">


                            <h5 className="card-title">

                                Restaurants

                            </h5>


                            <h2>

                                {stats.restaurants}

                            </h2>


                        </div>


                    </div>


                </div>





                <div className="col-lg-3 col-md-6">


                    <div className="card shadow h-100">


                        <div className="card-body text-center">


                            <h5 className="card-title">

                                Total Bookings

                            </h5>


                            <h2>

                                {stats.bookings}

                            </h2>


                        </div>


                    </div>


                </div>





                <div className="col-lg-3 col-md-6">


                    <div className="card shadow h-100">


                        <div className="card-body text-center">


                            <h5 className="card-title">

                                Pending Bookings

                            </h5>


                            <h2>

                                {stats.pendingBookings}

                            </h2>


                        </div>


                    </div>


                </div>



            </div>



        </div>


    );


}


export default Dashboard;