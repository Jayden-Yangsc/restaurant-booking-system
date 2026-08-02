import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function AddRestaurant() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        name: "",
        description: "",
        address: "",
        phone: "",
        website: "",
        image_url: "",
        opening_time: "",
        closing_time: "",
        capacity: ""

    });

    const handleChange = (e) => {

        setFormData({

            ...formData,

            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!formData.name.trim()) {

            alert("Restaurant name is required");

            return;

        }

        if (!formData.address.trim()) {

            alert("Address is required");

            return;

        }

        if (Number(formData.capacity) <= 0) {

            alert("Capacity must be greater than 0");

            return;

        }

        try {

            await api.post(

                "/restaurants",

                formData

            );

            alert("Restaurant added successfully");

            navigate("/admin/restaurants");

        } catch (error) {

            console.error(error);

            alert("Failed to add restaurant");

        }

    };

    return (

        <div className="container mt-5">

            <div
                className="card shadow mx-auto"
                style={{ maxWidth: "700px" }}
            >

                <div className="card-body">

                    <h2 className="text-center mb-4">
                        Add Restaurant
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">

                            <label className="form-label">
                                Restaurant Name
                            </label>

                            <input
                                className="form-control"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Description
                            </label>

                            <textarea
                                className="form-control"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Address
                            </label>

                            <input
                                className="form-control"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Phone
                            </label>

                            <input
                                className="form-control"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Website
                            </label>

                            <input
                                type="url"
                                className="form-control"
                                name="website"
                                value={formData.website}
                                onChange={handleChange}
                                placeholder="https://example.com"
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">
                                Image URL
                            </label>

                            <input
                                type="url"
                                className="form-control"
                                name="image_url"
                                value={formData.image_url}
                                onChange={handleChange}
                                placeholder="https://..."
                            />

                        </div>

                        <div className="row">

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Opening Time
                                </label>

                                <input
                                    type="time"
                                    className="form-control"
                                    name="opening_time"
                                    value={formData.opening_time}
                                    onChange={handleChange}
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Closing Time
                                </label>

                                <input
                                    type="time"
                                    className="form-control"
                                    name="closing_time"
                                    value={formData.closing_time}
                                    onChange={handleChange}
                                />

                            </div>

                        </div>

                        <div className="mb-4">

                            <label className="form-label">
                                Capacity
                            </label>

                            <input
                                type="number"
                                className="form-control"
                                name="capacity"
                                value={formData.capacity}
                                onChange={handleChange}
                                min="1"
                                required
                            />

                        </div>

                        <div className="d-flex gap-2">

                            <button
                                className="btn btn-success flex-fill"
                                type="submit"
                            >
                                Add Restaurant
                            </button>

                            <button
                                type="button"
                                className="btn btn-secondary flex-fill"
                                onClick={() => navigate("/admin/restaurants")}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}

export default AddRestaurant;