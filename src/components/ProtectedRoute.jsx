
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    if (role === "organizer") {
      return <Navigate to="/organizer-dashboard" replace />;
    }

    if (role === "attendee") {
      return <Navigate to="/attendee-dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}
