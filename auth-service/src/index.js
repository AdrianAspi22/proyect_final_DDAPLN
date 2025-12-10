const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { pool } = require("./db");

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET;

// =======================
// Registro (ALUMNO / ASESOR)
// =======================
app.post("/auth/register", async (req, res) => {
  try {
    const { nombreCompleto, dni, email, password, rol } = req.body;

    if (!nombreCompleto || !dni || !email || !password) {
      return res.status(400).json({ error: "Faltan campos" });
    }

    // SOLO permitimos ALUMNO o ASESOR desde el front
    const allowedRoles = ["ALUMNO", "ASESOR"];
    const rolFinal = allowedRoles.includes(rol) ? rol : "ALUMNO";

    const existe = await pool.query(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );
    if (existe.rowCount > 0) {
      return res.status(400).json({ error: "Email ya registrado" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO usuarios (nombre_completo, dni, email, password_hash, rol)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nombre_completo, email, rol`,
      [nombreCompleto, dni, email, passwordHash, rolFinal]
    );

    const user = result.rows[0];

    const token = jwt.sign(
      { id: user.id, rol: user.rol, email: user.email },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.status(201).json({
      usuario: {
        id: user.id,
        nombreCompleto: user.nombre_completo,
        email: user.email,
        rol: user.rol,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en registro" });
  }
});

// =======================
// Login (todos los roles)
// =======================
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );
    if (result.rowCount === 0) {
      return res.status(400).json({ error: "Credenciales inválidas" });
    }

    const user = result.rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(400).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user.id, rol: user.rol, email: user.email },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      usuario: {
        id: user.id,
        nombreCompleto: user.nombre_completo,
        email: user.email,
        rol: user.rol,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en login" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log("auth-service escuchando en puerto", PORT);
});
