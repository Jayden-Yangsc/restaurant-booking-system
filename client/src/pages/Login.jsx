import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";


function Login(){


    const [email,setEmail] = useState("");

    const [password,setPassword] = useState("");


    const navigate = useNavigate();



    const handleLogin = async(e)=>{


        e.preventDefault();


        try{


            const response = await api.post(
                "/auth/login",
                {
                    email,
                    password
                }
            );


            console.log(response.data);



            localStorage.setItem(
                "token",
                response.data.token
            );


            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            window.dispatchEvent(
                new Event("authChange")
            );



            alert("Login successful");



            // 所有用户登录后进入 Home page

            navigate("/");



        }
        catch(error){


            console.log(error);


            alert(
                error.response?.data?.message
                ||
                "Login failed"
            );


        }


    };



    return (

        <div className="container mt-5">


            <h2>
                Login
            </h2>



            <form onSubmit={handleLogin}>


                <input

                    className="form-control mb-3"

                    type="email"

                    placeholder="Email"

                    value={email}

                    onChange={
                        e=>setEmail(e.target.value)
                    }

                />



                <input

                    className="form-control mb-3"

                    type="password"

                    placeholder="Password"

                    value={password}

                    onChange={
                        e=>setPassword(e.target.value)
                    }

                />



                <button
                    className="btn btn-primary"
                    type="submit"
                >

                    Login

                </button>


            </form>


        </div>

    );


}


export default Login;