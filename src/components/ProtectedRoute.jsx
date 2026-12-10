import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import VerifyEmailGate from "@/components/VerifyEmailGate";

export default function ProtectedRoute() {
  const { user, loading, isAuthorized } = useAuth();
  const location = useLocation();

  // Wait for Firebase to restore the session before deciding (refresh-safe).
  if (loading) {
    return (
      <p className="py-16 text-center text-muted-foreground" role="status">
        Checking your session...
      </p>
    );
  }

  // Not signed in (or signed out): back to the login page.
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  // Signed in but email not verified yet: private pages stay locked.
  if (!isAuthorized) return <VerifyEmailGate />;

  return <Outlet />;
}
