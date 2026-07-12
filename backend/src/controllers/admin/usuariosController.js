import { pool } from "../../db.js";
import { getDispositivo } from "../../utils/dispositivo.js";

export async function getUsuarios(req, res) {
  try {
    const result = await pool.query(
      `SELECT id_usuario, nombres, apellidos, dni, telefono, email, username, tipo_usuario, estado, fecha_registro
       FROM users ORDER BY id_usuario`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener los usuarios" });
  }
}

export async function getUsuarioById(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT id_usuario, nombres, apellidos, dni, telefono, email, direccion, username, tipo_usuario, estado, fecha_registro
       FROM users WHERE id_usuario = $1`,
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el usuario" });
  }
}

export async function updateEstadoUsuario(req, res) {
  const { id } = req.params;
  const { estado } = req.body;

  if (!["ACTIVO", "BLOQUEADO", "INACTIVO"].includes(estado)) {
    return res.status(400).json({ error: "Estado inválido" });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET estado = $1 WHERE id_usuario = $2
       RETURNING id_usuario, nombres, apellidos, email, tipo_usuario, estado`,
      [estado, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, $2, $3, $4)`,
      [req.user.id_usuario, `CAMBIO_ESTADO_USUARIO_${id}_${estado}`, req.ip, getDispositivo(req)]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar el usuario" });
  }
}
