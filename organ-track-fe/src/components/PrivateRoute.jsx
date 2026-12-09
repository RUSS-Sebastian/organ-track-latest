import { Navigate } from "react-router-dom";

// Pages that need a login. Logged-out visitors go to `redirectTo`
// (Login by default). Only Login redirects show the bilingual "please log in" banner.
const PrivateRoute = ({ children, redirectTo = "/login" }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={redirectTo === "/login" ? { authRequired: true } : undefined}
      />
    );
  }

  return children;
};

export default PrivateRoute;
