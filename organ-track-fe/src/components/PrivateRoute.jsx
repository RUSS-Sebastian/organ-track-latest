import { Navigate } from "react-router-dom";
import { useEffect, useRef } from "react";

// Pages that need a login. Logged-out visitors go to `redirectTo`
// (Login by default). Only the Login redirect shows the "please log in" alert.
const PrivateRoute = ({ children, redirectTo = "/login" }) => {
  const token = localStorage.getItem("token");
  const shouldAlert = redirectTo === "/login";
  const alertedRef = useRef(false);

  useEffect(() => {
    if (token) {
      alertedRef.current = false;
      return;
    }
    if (shouldAlert && !alertedRef.current) {
      alertedRef.current = true;
      alert("You are not logged in. Please login to access this page");
    }
  }, [token, shouldAlert]);

  if (!token) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default PrivateRoute;
