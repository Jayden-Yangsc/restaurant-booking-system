import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

function Restaurants() {

    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {

        const fetchRestaurants = async () => {

            try {

                const response = await api.get("/restaurants");
                setRestaurants(response.data);

            } catch (error) {

                console.error("Failed to fetch restaurants:", error);

            } finally {

                setLoading(false);

            }

        };

        fetchRestaurants();

    }, []);

    if (loading) {
        return <h2>Loading restaurants...</h2>;
    }

    return (

        <div className="container mt-4">


            <h1 className="text-center mb-4">
                Restaurant Booking System
            </h1>



            <div className="row">


                {
                    restaurants.map((restaurant)=>(


                        <div
                            className="col-md-4 mb-4"
                            key={restaurant.id}
                        >


                            <div className="card h-100 shadow">


                                {
                                    restaurant.image_url &&
                                    (
                                        <img

                                            src={restaurant.image_url}

                                            className="card-img-top"

                                            alt={restaurant.name}

                                            style={{
                                                height:"200px",
                                                objectFit:"cover"
                                            }}

                                        />
                                    )
                                }



                                <div className="card-body">


                                    <h3 className="card-title">

                                        {restaurant.name}

                                    </h3>



                                    <p className="card-text">

                                        {restaurant.description}

                                    </p>



                                    <p>

                                        📍 {restaurant.address}

                                    </p>



                                    <p>

                                        📞 {restaurant.phone}

                                    </p>



                                    <button

                                        className="btn btn-primary"

                                        onClick={() =>
                                            navigate(
                                                `/booking/${restaurant.id}`
                                            )
                                        }

                                    >

                                        Book Now

                                    </button>


                                </div>


                            </div>


                        </div>


                    ))
                }


            </div>


        </div>

    );
    
}

export default Restaurants;