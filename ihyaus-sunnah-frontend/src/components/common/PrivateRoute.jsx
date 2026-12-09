import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authAPI } from "../../services/api";

const clearLegacyAuthStorage = () => {
  window.localStorage.removeItem("token");
  window.localStorage.removeItem("adminUser");
};

const PrivateRoute = () => {
  const [status, setStatus] = useState("checking");
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const location = useLocation();

  useEffect(() => {
    authAPI
      .getSession()
      .then(({ user }) => {
        setStatus(
          ["admin", "director"].includes(user?.role)
            ? "authorized"
            : "unauthorized"
        );
        setMustChangePassword(Boolean(user?.mustChangePassword));
      })
      .catch(() => {
        clearLegacyAuthStorage();
        setStatus("unauthorized");
      });
  }, []);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Checking session...
      </div>
    );
  }

  if (status !== "authorized") return <Navigate to="/login" replace />;
  if (mustChangePassword && location.pathname !== "/admin/change-password") return <Navigate to="/admin/change-password" replace />;
  return <Outlet />;
};

export default PrivateRoute;
