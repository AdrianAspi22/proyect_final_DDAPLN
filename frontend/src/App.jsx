import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AlumnoDashboard from "./pages/AlumnoDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AsesorDashboard from "./pages/AsesorDashboard";

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div>
      <nav style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
        <Link to="/">Inicio</Link> |{" "}
        {!user && <Link to="/login">Login</Link>} |{" "}
        {!user && <Link to="/register">Registrarse</Link>}
        {user && (
          <>
            {" | "}
            <button onClick={handleLogout}>Salir ({user.rol})</button>
          </>
        )}
      </nav>

      <div style={{ padding: "1rem" }}>
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                user.rol === "ALUMNO" ? (
                  <Navigate to="/alumno" />
                ) : user.rol === "ADMIN" ? (
                  <Navigate to="/admin" />
                ) : (
                  <Navigate to="/asesor" />
                )
              ) : (
                <div>Bienvenido, inicia sesión o regístrate.</div>
              )
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/alumno"
            element={
              <PrivateRoute roles={["ALUMNO"]}>
                <AlumnoDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute roles={["ADMIN"]}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/asesor"
            element={
              <PrivateRoute roles={["ASESOR"]}>
                <AsesorDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </div>
  );
}
