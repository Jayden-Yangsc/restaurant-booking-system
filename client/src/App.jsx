import { BrowserRouter, Routes, Route } from "react-router-dom";


import Navbar from "./components/Navbar";
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";


import Login from "./pages/Login";
import Register from "./pages/Register";

import Restaurants from "./pages/Restaurants";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";


import Dashboard from "./pages/Dashboard";
import AdminRestaurants from "./pages/AdminRestaurants";
import AdminBookings from "./pages/AdminBookings";
import AddRestaurant from "./pages/AddRestaurant";
import EditRestaurant from "./pages/EditRestaurant";



function App(){


    return (


        <BrowserRouter>


            <Routes>



                {/* ======================
                    Public / Customer Pages
                ======================= */}



                <Route

                    path="/"

                    element={
                        <>
                            <Navbar />
                            <Restaurants />
                        </>
                    }

                />



                <Route

                    path="/login"

                    element={
                        <>
                            <Navbar />
                            <Login />
                        </>
                    }

                />



                <Route

                    path="/register"

                    element={
                        <>
                            <Navbar />
                            <Register />
                        </>
                    }

                />



                <Route

                    path="/booking/:id"

                    element={
                        <>
                            <Navbar />
                            <Booking />
                        </>
                    }

                />



                <Route

                    path="/my-bookings"

                    element={
                        <>
                            <Navbar />
                            <MyBookings />
                        </>
                    }

                />





                {/* ======================
                    Admin Pages
                ======================= */}



                <Route

                    element={

                        <ProtectedRoute>

                            <>

                                <Navbar />

                                <AdminLayout />

                            </>

                        </ProtectedRoute>

                    }

                >



                    <Route

                        path="/dashboard"

                        element={<Dashboard />}

                    />



                    <Route

                        path="/admin/restaurants"

                        element={<AdminRestaurants />}

                    />



                    <Route

                        path="/admin/restaurants/add"

                        element={<AddRestaurant />}

                    />



                    <Route

                        path="/admin/restaurants/edit/:id"

                        element={<EditRestaurant />}

                    />



                    <Route

                        path="/admin/bookings"

                        element={<AdminBookings />}

                    />



                </Route>



            </Routes>


        </BrowserRouter>


    );


}


export default App;