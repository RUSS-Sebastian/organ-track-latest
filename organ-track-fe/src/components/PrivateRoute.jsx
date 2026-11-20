import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

// Pages that need a login. Logged-out visitors go to `redirectTo`
// (Login by default). Only the Login redirect shows the "please log in" alert.
const PrivateRoute = ({ children, redirectTo = "/login" }) => {
  const token = localStorage.getItem("token");
  const [showAlert, setShowAlert] = useState(false);
  const shouldAlert = redirectTo === "/login";

  useEffect(() => {
    if (!token && shouldAlert) {
      setShowAlert(true);
    }
  }, [token, shouldAlert]);

  if (!token) {
    if (showAlert) {
      alert("You are not logged in. Please login to access this page");
      setShowAlert(false);
    }
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default PrivateRoute;
