import { pool } from "../db.js";

export async function getPerfil(req, res) {
  const { id_usuario } = req.query;
  try {
    const result = await pool.query(
      `SELECT id_usuario, nombres, apellidos, dni, telefono, email, direccion, username, tipo_usuario, estado, fecha_registro
       FROM users WHERE id_usuario = $1`,
      [id_usuario]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el perfil" });
  }
}

export async function updatePerfil(req, res) {
  const { id_usuario, telefono, direccion } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET telefono = COALESCE($1, telefono), direccion = COALESCE($2, direccion)
       WHERE id_usuario = $3
       RETURNING id_usuario, nombres, apellidos, dni, telefono, email, direccion, username, tipo_usuario, estado`,
      [telefono, direccion, id_usuario]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar el perfil" });
  }
}
