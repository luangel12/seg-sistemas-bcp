import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { getDispositivo } from "../utils/dispositivo.js";

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y password son requeridos" });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    if (user.estado !== "ACTIVO") {
      return res.status(403).json({ error: "Usuario bloqueado o inactivo" });
    }

    const token = jwt.sign(
      { id_usuario: user.id_usuario, email: user.email, tipo_usuario: user.tipo_usuario },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, 'LOGIN', $2, $3)`,
      [user.id_usuario, req.ip, getDispositivo(req)]
    );

    res.json({
      token,
      usuario: {
        id_usuario: user.id_usuario,
        nombres: user.nombres,
        apellidos: user.apellidos,
        email: user.email,
        tipo_usuario: user.tipo_usuario,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
}

export async function loginAdmin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y password son requeridos" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND tipo_usuario IN ('ADMIN', 'DESARROLLADOR')",
      [email]
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    if (user.estado !== "ACTIVO") {
      return res.status(403).json({ error: "Usuario bloqueado o inactivo" });
    }

    const token = jwt.sign(
      { id_usuario: user.id_usuario, email: user.email, tipo_usuario: user.tipo_usuario },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, 'LOGIN_ADMIN', $2, $3)`,
      [user.id_usuario, req.ip, getDispositivo(req)]
    );

    res.json({
      token,
      usuario: {
        id_usuario: user.id_usuario,
        nombres: user.nombres,
        apellidos: user.apellidos,
        email: user.email,
        tipo_usuario: user.tipo_usuario,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
}
