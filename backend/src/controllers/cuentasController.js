import { pool } from "../db.js";

export async function getMisCuentas(req, res) {
  const { id_usuario } = req.query;
  try {
    const result = await pool.query(
      `SELECT id_cuenta, numero_cuenta, cci, tipo, moneda, saldo, estado, fecha_apertura
       FROM cuentas WHERE id_usuario = $1 ORDER BY fecha_apertura DESC`,
      [id_usuario]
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
    // NOTA DE LABORATORIO: "id" se concatena sin parametrizar a proposito
    // (WSTG-INPV-05), para pruebas de SQL injection del curso. Sin auth.
    const result = await pool.query(
      `SELECT id_cuenta, numero_cuenta, cci, tipo, moneda, saldo, estado, fecha_apertura
       FROM cuentas WHERE id_cuenta = ${id}`
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cuenta no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
