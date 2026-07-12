import { pool } from "../db.js";

export async function getMisCuentas(req, res) {
  try {
    const result = await pool.query(
      `SELECT id_cuenta, numero_cuenta, cci, tipo, moneda, saldo, estado, fecha_apertura
       FROM cuentas WHERE id_usuario = $1 ORDER BY fecha_apertura DESC`,
      [req.user.id_usuario]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las cuentas" });
  }
}

export async function getCuentaById(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT id_cuenta, numero_cuenta, cci, tipo, moneda, saldo, estado, fecha_apertura
       FROM cuentas WHERE id_cuenta = $1 AND id_usuario = $2`,
      [id, req.user.id_usuario]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cuenta no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener la cuenta" });
  }
}
