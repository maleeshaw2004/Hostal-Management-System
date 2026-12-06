
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {

    const { isAuthenticated, user } = useAuth();

    // Check login status
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check user role
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        // Redirect according to logged-in user's role
        if (user?.role === "RESIDENT") {
            return <Navigate to="/resident/dashboard" replace />;
        }

        if (user?.role === "PROPERTY_MANAGER") {
            return <Navigate to="/dashboard" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
