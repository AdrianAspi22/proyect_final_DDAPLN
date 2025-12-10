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
    req.user = jwt.verify(token, JWT_SECRET);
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

// Lista de asesores
app.get("/asesores", auth, requireRole("ADMIN", "ALUMNO"), async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nombre_completo, email FROM usuarios WHERE rol = 'ASESOR'"
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Error al listar asesores" });
  }
});

// Asesor ve sus asesorados
app.get(
  "/asesores/me/asesorados",
  auth,
  requireRole("ASESOR"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT s.*
         FROM solicitudes s
         WHERE s.asesor_id = $1
         ORDER BY s.created_at DESC`,
        [req.user.id]
      );
      res.json(result.rows);
    } catch {
      res.status(500).json({ error: "Error al listar asesorados" });
    }
  }
);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log("asesores-service escuchando en", PORT);
});
