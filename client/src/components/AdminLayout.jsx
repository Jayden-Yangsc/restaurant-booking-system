import { Link, Outlet } from "react-router-dom";

function AdminLayout(){


    return (


        <div className="d-flex">


            {/* Sidebar */}

            <div
                className="bg-dark text-white p-3"
                style={{
                    width:"250px",
                    minHeight:"100vh"
                }}
            >


                <h4 className="mb-4">
                    Admin Panel
                </h4>



                <div className="list-group">


                    <Link
                        to="/dashboard"
                        className="list-group-item list-group-item-action"
                    >
                        📊 Dashboard
                    </Link>



                    <Link
                        to="/admin/restaurants"
                        className="list-group-item list-group-item-action"
                    >
                        🍽 Restaurants
                    </Link>



                    <Link
                        to="/admin/bookings"
                        className="list-group-item list-group-item-action"
                    >
                        📅 Bookings
                    </Link>


                </div>
                


            </div>





            {/* Main Content */}

            <div className="flex-grow-1 p-4">


                <Outlet />


            </div>


        </div>


    );


}


export default AdminLayout;