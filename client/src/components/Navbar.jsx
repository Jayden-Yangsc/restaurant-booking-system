import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";


function Navbar(){


    const navigate = useNavigate();



    const getUser = ()=>{

        const user = localStorage.getItem("user");

        return user ? JSON.parse(user) : null;

    };



    const [token,setToken] = useState(
        localStorage.getItem("token")
    );


    const [user,setUser] = useState(
        getUser()
    );



    // Listen login/logout changes

    useEffect(()=>{


        const updateNavbar = ()=>{


            setToken(
                localStorage.getItem("token")
            );


            setUser(
                getUser()
            );


        };



        window.addEventListener(
            "authChange",
            updateNavbar
        );



        return ()=>{


            window.removeEventListener(
                "authChange",
                updateNavbar
            );


        };


    },[]);





    const handleLogout = ()=>{


        localStorage.removeItem("token");

        localStorage.removeItem("user");



        window.dispatchEvent(
            new Event("authChange")
        );



        alert("Logout successful");


        navigate("/");


    };





    return (


        <nav
            className="navbar navbar-expand-lg navbar-dark bg-dark px-4"
        >



            <Link

                className="navbar-brand text-warning"

                to="/"

            >

                🍽 Restaurant Booking

            </Link>





            <div className="ms-auto">



                {/* Home always visible */}

                <Link

                    className="btn btn-outline-light me-2"

                    to="/"

                >

                    Home

                </Link>






                {/* Not logged in */}

                {
                    !token && (

                        <>


                            <Link

                                className="btn btn-outline-light me-2"

                                to="/login"

                            >

                                Login

                            </Link>



                            <Link

                                className="btn btn-outline-light"

                                to="/register"

                            >

                                Register

                            </Link>


                        </>

                    )
                }






                {/* Customer */}

                {
                    token &&
                    user?.role === "customer" && (

                        <>


                            <Link

                                className="btn btn-outline-light me-2"

                                to="/my-bookings"

                            >

                                My Bookings

                            </Link>




                            <button

                                className="btn btn-danger"

                                onClick={handleLogout}

                            >

                                Logout

                            </button>


                        </>

                    )
                }







                {/* Admin */}

                {
                    token &&
                    user?.role === "admin" && (

                        <>


                            <Link

                                className="btn btn-outline-light me-2"

                                to="/my-bookings"

                            >

                                My Bookings

                            </Link>




                            <Link

                                className="btn btn-warning me-2"

                                to="/dashboard"

                            >

                                Dashboard

                            </Link>




                            <button

                                className="btn btn-danger"

                                onClick={handleLogout}

                            >

                                Logout

                            </button>


                        </>

                    )
                }




            </div>



        </nav>


    );


}


export default Navbar;