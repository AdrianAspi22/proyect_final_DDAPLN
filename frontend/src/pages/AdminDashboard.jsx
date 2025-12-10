import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [solicitudes, setSolicitudes] = useState([]);
  const [asesores, setAsesores] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const authHeader = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    try {
      const [solRes, asRes] = await Promise.all([
        api.get("/api/solicitudes", { headers: authHeader }),
        api.get("/api/asesores", { headers: authHeader }),
      ]);
      setSolicitudes(solRes.data);
      setAsesores(asRes.data);
    } catch (err) {
      setMensaje("Error cargando datos de admin");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const cambiarEstado = async (id, estado) => {
    try {
      await api.post(
        `/api/solicitudes/${id}/estado`,
        { estado },
        { headers: authHeader }
      );
      setMensaje("Estado actualizado");
      loadData();
    } catch (err) {
      setMensaje("Error al cambiar estado");
    }
  };

  const asignarAsesor = async (id, asesorId) => {
    try {
      await api.post(
        `/api/solicitudes/${id}/asignar`,
        { asesorId },
        { headers: authHeader }
      );
      setMensaje("Asesor asignado");
      loadData();
    } catch (err) {
      setMensaje("Error al asignar asesor");
    }
  };

  return (
    <div>
      <h2>Admin - Gestión de Solicitudes</h2>
      {mensaje && <p>{mensaje}</p>}
      <table border="1" cellPadding="4">
        <thead>
          <tr>
            <th>ID</th>
            <th>Alumno</th>
            <th>DNI</th>
            <th>Tema</th>
            <th>Grupo</th>
            <th>Estado</th>
            <th>Asesor</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {solicitudes.map((s) => (
            <tr key={s.id}>
              <td>{s.id}</td>
              <td>{s.nombre_completo}</td>
              <td>{s.dni}</td>
              <td>{s.tema}</td>
              <td>{s.grupo_investigacion}</td>
              <td>{s.estado}</td>
              <td>{s.asesor_id || "-"}</td>
              <td>
                <button onClick={() => cambiarEstado(s.id, "APROBADA")}>
                  Aprobar
                </button>
                <button onClick={() => cambiarEstado(s.id, "RECHAZADA")}>
                  Rechazar
                </button>
                <select
                  onChange={(e) =>
                    e.target.value && asignarAsesor(s.id, e.target.value)
                  }
                  defaultValue=""
                >
                  <option value="">Asignar asesor</option>
                  {asesores.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre_completo || a.nombre_completo || a.email}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
