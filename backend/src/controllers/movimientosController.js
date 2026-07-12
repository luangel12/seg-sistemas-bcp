import { pool } from "../db.js";

export async function getMisMovimientos(req, res) {
  const { id_usuario, id_cuenta } = req.query;

  try {
    const params = [id_usuario];
    let filtroCuenta = "";
    if (id_cuenta) {
      params.push(id_cuenta);
      filtroCuenta = `AND m.id_cuenta = $${params.length}`;
    }

    const result = await pool.query(
      `SELECT m.id_movimiento, m.id_cuenta, c.numero_cuenta, m.tipo, m.monto, m.saldo_resultante, m.descripcion, m.fecha
       FROM movimientos m
       JOIN cuentas c ON c.id_cuenta = m.id_cuenta
       WHERE c.id_usuario = $1 ${filtroCuenta}
       ORDER BY m.fecha DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener el historial de movimientos" });
  }
}
