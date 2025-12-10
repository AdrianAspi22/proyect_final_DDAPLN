import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function RegisterPage() {
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [dni, setDni] = useState("");
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState("ALUMNO"); // ALUMNO o ASESOR
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const resp = await api.post("/api/register", {
        nombreCompleto,
        dni,
        email,
        password,
        rol,
      });
      login(resp.data.usuario, resp.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Error al registrarse");
    }
  };

  return (
    <div>
      <h2>Registro</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Nombre completo:</label>{" "}
          <input
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
          />
        </div>
        <div>
          <label>DNI:</label>{" "}
          <input value={dni} onChange={(e) => setDni(e.target.value)} />
        </div>
        <div>
          <label>Email:</label>{" "}
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label>Rol:</label>{" "}
          <select value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="ALUMNO">Alumno</option>
            <option value="ASESOR">Asesor</option>
          </select>
        </div>
        <div>
          <label>Password:</label>{" "}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit">Crear cuenta</button>
      </form>
    </div>
  );
}
