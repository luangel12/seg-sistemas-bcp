import { pool } from "../../db.js";
import { getDispositivo } from "../../utils/dispositivo.js";

export async function getCuentas(req, res) {
  try {
    const result = await pool.query(
      `SELECT c.id_cuenta, c.numero_cuenta, c.cci, c.tipo, c.moneda, c.saldo, c.estado, c.fecha_apertura,
              u.id_usuario, u.nombres, u.apellidos, u.email
       FROM cuentas c
       JOIN users u ON u.id_usuario = c.id_usuario
       ORDER BY c.id_cuenta`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las cuentas" });
  }
}

export async function updateEstadoCuenta(req, res) {
  const { id } = req.params;
  const { estado } = req.body;

  if (!["ACTIVA", "BLOQUEADA", "CERRADA"].includes(estado)) {
    return res.status(400).json({ error: "Estado inválido" });
  }

  try {
    const result = await pool.query(
      `UPDATE cuentas SET estado = $1 WHERE id_cuenta = $2
       RETURNING id_cuenta, numero_cuenta, estado, id_usuario`,
      [estado, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cuenta no encontrada" });
    }

    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, $2, $3, $4)`,
      [result.rows[0].id_usuario, `CAMBIO_ESTADO_CUENTA_${id}_${estado}`, req.ip, getDispositivo(req)]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar la cuenta" });
  }
}
