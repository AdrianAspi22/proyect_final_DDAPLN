import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function AsesorDashboard() {
  const { token } = useAuth();
  const [asesorados, setAsesorados] = useState([]);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const resp = await api.get("/api/mis-asesorados", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAsesorados(resp.data);
      } catch (err) {
        setMensaje("Error al cargar asesorados");
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2>Asesor - Mis asesorados</h2>
      {mensaje && <p>{mensaje}</p>}
      <ul>
        {asesorados.map((s) => (
          <li key={s.id}>
            #{s.id} - {s.nombre_completo} ({s.grupo_investigacion}) - {s.tema}
          </li>
        ))}
      </ul>
    </div>
  );
}
