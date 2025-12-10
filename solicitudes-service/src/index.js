const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { pool } = require("./db");

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET;

function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Token requerido" });

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido" });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return res.status(403).json({ error: "No autorizado" });
    }
    next();
  };
}

// Alumno crea solicitud
app.post("/solicitudes", auth, requireRole("ALUMNO"), async (req, res) => {
  const { nombreCompleto, dni, tema, grupoInvestigacion } = req.body;

  if (!nombreCompleto || !dni || !tema || !grupoInvestigacion) {
    return res.status(400).json({ error: "Faltan campos" });
  }
  if (!["GINSOF", "RESEGTI"].includes(grupoInvestigacion)) {
    return res.status(400).json({ error: "Grupo inválido" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO solicitudes (
        alumno_id, nombre_completo, dni, tema, grupo_investigacion
      ) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, nombreCompleto, dni, tema, grupoInvestigacion]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear solicitud" });
  }
});

// Admin lista solicitudes
app.get("/solicitudes", auth, requireRole("ADMIN"), async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM solicitudes ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Error al listar" });
  }
});

// Admin aprueba / rechaza
app.post(
  "/solicitudes/:id/estado",
  auth,
  requireRole("ADMIN"),
  async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body; // APROBADA o RECHAZADA

    if (!["APROBADA", "RECHAZADA"].includes(estado)) {
      return res.status(400).json({ error: "Estado inválido" });
    }

    try {
      const result = await pool.query(
        `UPDATE solicitudes
         SET estado = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [estado, id]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ error: "No encontrada" });
      }
      res.json(result.rows[0]);
    } catch {
      res.status(500).json({ error: "Error al actualizar estado" });
    }
  }
);

// Admin asigna asesor
app.post(
  "/solicitudes/:id/asignar",
  auth,
  requireRole("ADMIN"),
  async (req, res) => {
    const { id } = req.params;
    const { asesorId } = req.body;

    if (!asesorId) return res.status(400).json({ error: "asesorId requerido" });

    try {
      const result = await pool.query(
        `UPDATE solicitudes
         SET asesor_id = $1, estado = 'APROBADA', updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [asesorId, id]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ error: "No encontrada" });
      }

      // TODO: llamar a notificaciones-service para avisar al asesor

      res.json(result.rows[0]);
    } catch {
      res.status(500).json({ error: "Error al asignar asesor" });
    }
  }
);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log("solicitudes-service escuchando en", PORT);
});
