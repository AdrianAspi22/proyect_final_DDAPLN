const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch"); // npm i node-fetch@2

const app = express();
app.use(express.json());
app.use(cors());

// URLs internas (Services de Kubernetes tipo ClusterIP)
const AUTH_URL = process.env.AUTH_URL || "http://auth-service:3001";
const SOLICITUDES_URL = process.env.SOLICITUDES_URL || "http://solicitudes-service:3002";
const ASESORES_URL = process.env.ASESORES_URL || "http://asesores-service:3003";

// ======== AUTH ========

// Registro (alumno o asesor)
app.post("/api/register", async (req, res) => {
  try {
    // req.body: { nombreCompleto, dni, email, password, rol }
    const { rol } = req.body;
    if (!["ALUMNO", "ASESOR"].includes(rol)) {
      return res.status(400).json({ error: "Rol inválido" });
    }

    const resp = await fetch(`${AUTH_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en BFF register" });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const resp = await fetch(`${AUTH_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en BFF login" });
  }
});

// ======== SOLICITUDES (proxy) ========

// Crear solicitud (ALUMNO)
app.post("/api/solicitudes", async (req, res) => {
  const token = req.headers.authorization || "";
  try {
    const resp = await fetch(`${SOLICITUDES_URL}/solicitudes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(req.body),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF crear solicitud" });
  }
});

// Listar solicitudes (ADMIN)
app.get("/api/solicitudes", async (req, res) => {
  const token = req.headers.authorization || "";
  try {
    const resp = await fetch(`${SOLICITUDES_URL}/solicitudes`, {
      headers: { Authorization: token },
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF listar solicitudes" });
  }
});

// Cambiar estado (APROBADA / RECHAZADA) (ADMIN)
app.post("/api/solicitudes/:id/estado", async (req, res) => {
  const token = req.headers.authorization || "";
  const { id } = req.params;

  try {
    const resp = await fetch(`${SOLICITUDES_URL}/solicitudes/${id}/estado`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(req.body), // { estado }
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF cambiar estado" });
  }
});

// Asignar asesor (ADMIN)
app.post("/api/solicitudes/:id/asignar", async (req, res) => {
  const token = req.headers.authorization || "";
  const { id } = req.params;

  try {
    const resp = await fetch(`${SOLICITUDES_URL}/solicitudes/${id}/asignar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(req.body), // { asesorId }
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF asignar asesor" });
  }
});

// ======== ASESORES ========

// Lista de asesores (para que admin vea y para que alumno sepa quién existe)
app.get("/api/asesores", async (req, res) => {
  const token = req.headers.authorization || "";
  try {
    const resp = await fetch(`${ASESORES_URL}/asesores`, {
      headers: { Authorization: token },
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF asesores" });
  }
});

// Asesor ve sus asesorados
app.get("/api/mis-asesorados", async (req, res) => {
  const token = req.headers.authorization || "";
  try {
    const resp = await fetch(`${ASESORES_URL}/asesores/me/asesorados`, {
      headers: { Authorization: token },
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error BFF mis asesorados" });
  }
});

const PORT = process.env.PORT || 3200; // el mismo que usas en Terraform
app.listen(PORT, () => {
  console.log("bff-service escuchando en", PORT);
});
