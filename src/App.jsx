import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebase";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import ConfigMissing from "@/components/ConfigMissing";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Notes from "@/pages/Notes";
import NotFound from "@/pages/NotFound";

export default function App() {
  if (!isFirebaseConfigured) return <ConfigMissing />;

  return (
    <AuthProvider>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected: signed in + verified @ac.bd email */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notes" element={<Notes />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
