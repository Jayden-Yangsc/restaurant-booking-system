import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

function AdminRestaurants() {

    const [restaurants, setRestaurants] = useState([]);

    useEffect(() => {

    const fetchRestaurants = async () => {
        try {
            const response = await api.get("/restaurants");
            setRestaurants(response.data);
        } catch (error) {
            console.error(error);
        }
    };

        fetchRestaurants();

    }, []);

    const deleteRestaurant = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this restaurant?"
        );


        if (!confirmDelete) {
            return;
        }


        try {

            await api.delete(
                `/restaurants/${id}`
            );


            alert("Restaurant deleted successfully");


            // refresh list
            setRestaurants(
                restaurants.filter(
                    restaurant => restaurant.id !== id
                )
            );


        } catch(error) {

            console.error(error);

            alert("Delete failed");

        }

    };

    return (
        <div className="container mt-5">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Restaurant Management</h2>

                <Link
                    to="/admin/restaurants/add"
                    className="btn btn-success"
                >
                    + Add Restaurant
                </Link>
            </div>

            <table className="table table-striped table-bordered">

                <thead className="table-dark">
                    <tr>
                        <th>No.</th>
                        <th>Name</th>
                        <th>Address</th>
                        <th>Phone</th>
                        <th>Opening Hours</th>
                        <th>Capacity</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {restaurants.length === 0 ? (

                        <tr>

                            <td
                                colSpan="7"
                                className="text-center py-4"
                            >
                                No restaurants found
                            </td>

                        </tr>

                    ) : (

                    restaurants.map((restaurant,index)=>(

                    <tr key={restaurant.id}>

                        <td>
                            {index + 1}
                        </td>

                        <td>
                            {restaurant.name}
                        </td>

                        <td>
                            {restaurant.address}
                        </td>

                        <td>
                            {restaurant.phone || "-"}
                        </td>

                        <td>

                            {restaurant.opening_time && restaurant.closing_time
                            ?
                            `${restaurant.opening_time} - ${restaurant.closing_time}`
                            :
                            "-"
                            }

                        </td>

                        <td>
                            {restaurant.capacity}
                        </td>


                        <td>
                            <Link
                                to={`/admin/restaurants/edit/${restaurant.id}`}
                                className="btn btn-primary btn-sm me-2"
                            >
                                Edit
                            </Link>

                            <button

                                className="btn btn-danger btn-sm"

                                onClick={() =>
                                    deleteRestaurant(restaurant.id)
                                }

                            >
                                Delete
                            </button>

                        </td>


                    </tr>

                    ))

                    )

                    }

                </tbody>

            </table>

        </div>
    );
}

export default AdminRestaurants;