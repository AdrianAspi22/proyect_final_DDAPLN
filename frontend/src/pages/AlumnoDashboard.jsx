import { useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function AlumnoDashboard() {
  const { token, user } = useAuth();
  const [nombreCompleto, setNombreCompleto] = useState(user?.nombreCompleto || "");
  const [dni, setDni] = useState("");
  const [tema, setTema] = useState("");
  const [grupoInvestigacion, setGrupoInvestigacion] = useState("GINSOF");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      const resp = await api.post(
        "/api/solicitudes",
        { nombreCompleto, dni, tema, grupoInvestigacion },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMensaje("Solicitud enviada correctamente.");
      setTema("");
    } catch (err) {
      setMensaje(err.response?.data?.error || "Error al enviar solicitud");
    }
  };

  return (
    <div>
      <h2>Alumno - Nueva Solicitud</h2>
      {mensaje && <p>{mensaje}</p>}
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
          <label>Tema:</label>{" "}
          <input value={tema} onChange={(e) => setTema(e.target.value)} />
        </div>
        <div>
          <label>Grupo de investigación:</label>{" "}
          <select
            value={grupoInvestigacion}
            onChange={(e) => setGrupoInvestigacion(e.target.value)}
          >
            <option value="GINSOF">GINSOF</option>
            <option value="RESEGTI">RESEGTI</option>
          </select>
        </div>
        <button type="submit">Enviar solicitud</button>
      </form>
    </div>
  );
}
