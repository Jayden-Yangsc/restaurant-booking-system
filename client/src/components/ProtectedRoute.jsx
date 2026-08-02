import { Navigate } from "react-router-dom";


function ProtectedRoute({ children }) {


    const token = localStorage.getItem("token");


    const user = JSON.parse(
        localStorage.getItem("user")
    );



    // 没有登录

    if (!token || !user) {


        return <Navigate to="/" />;


    }




    // 不是admin

    if (user.role !== "admin") {


        return <Navigate to="/" />;


    }



    return children;


}


export default ProtectedRoute;