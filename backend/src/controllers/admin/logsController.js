import { pool } from "../../db.js";

export async function getLogs(req, res) {
  const { id_usuario } = req.query;

  try {
    const params = [];
    let filtro = "";
    if (id_usuario) {
      params.push(id_usuario);
      filtro = `WHERE l.id_usuario = $${params.length}`;
    }

    const result = await pool.query(
      `SELECT l.id_log, l.id_usuario, u.nombres, u.apellidos, u.email, l.accion, l.ip, l.dispositivo, l.fecha
       FROM logs_auditoria l
       JOIN users u ON u.id_usuario = l.id_usuario
       ${filtro}
       ORDER BY l.fecha DESC
       LIMIT 200`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener los logs" });
  }
}
