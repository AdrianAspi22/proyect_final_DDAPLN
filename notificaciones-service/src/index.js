const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { pool } = require("./db");

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET;

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ error: "Token requerido" });
  const token = h.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido" });
  }
}

// Endpoint interno (lo usa solicitudes-service) para crear notificación
app.post("/notificaciones", async (req, res) => {
  const { usuarioId, mensaje } = req.body;
  if (!usuarioId || !mensaje)
    return res.status(400).json({ error: "Faltan datos" });

  try {
    const result = await pool.query(
      `INSERT INTO notificaciones (usuario_id, mensaje)
       VALUES ($1, $2) RETURNING *`,
      [usuarioId, mensaje]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Error al crear notificación" });
  }
});

// El usuario ve sus notificaciones
app.get("/notificaciones/mias", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notificaciones
       WHERE usuario_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Error al listar notificaciones" });
  }
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log("notificaciones-service en", PORT);
});
