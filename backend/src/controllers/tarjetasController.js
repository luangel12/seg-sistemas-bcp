import { pool } from "../db.js";

export async function getMisTarjetas(req, res) {
  const { id_usuario } = req.query;
  try {
    const result = await pool.query(
      `SELECT t.id_tarjeta, t.numero_tarjeta, t.tipo, t.fecha_vencimiento, t.estado,
              c.id_cuenta, c.numero_cuenta, c.tipo AS tipo_cuenta
       FROM tarjetas t
       JOIN cuentas c ON c.id_cuenta = t.id_cuenta
       WHERE c.id_usuario = $1
       ORDER BY t.id_tarjeta DESC`,
      [id_usuario]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las tarjetas" });
  }
}
