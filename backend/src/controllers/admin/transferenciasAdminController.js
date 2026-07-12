import { pool } from "../../db.js";
import { getDispositivo } from "../../utils/dispositivo.js";

export async function getTransferencias(req, res) {
  try {
    const result = await pool.query(
      `SELECT tr.id_transferencia, tr.monto, tr.moneda, tr.concepto, tr.fecha, tr.estado,
              co.numero_cuenta AS cuenta_origen, uo.email AS usuario_origen,
              cd.numero_cuenta AS cuenta_destino, ud.email AS usuario_destino
       FROM transferencias tr
       JOIN cuentas co ON co.id_cuenta = tr.id_cuenta_origen
       JOIN cuentas cd ON cd.id_cuenta = tr.id_cuenta_destino
       JOIN users uo ON uo.id_usuario = co.id_usuario
       JOIN users ud ON ud.id_usuario = cd.id_usuario
       ORDER BY tr.fecha DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las transferencias" });
  }
}

export async function updateEstadoTransferencia(req, res) {
  const { id } = req.params;
  const { estado } = req.body;

  if (!["PENDIENTE", "COMPLETADA", "RECHAZADA"].includes(estado)) {
    return res.status(400).json({ error: "Estado inválido" });
  }

  try {
    const result = await pool.query(
      `UPDATE transferencias tr SET estado = $1 WHERE id_transferencia = $2
       RETURNING id_transferencia, estado,
         (SELECT id_usuario FROM cuentas WHERE id_cuenta = tr.id_cuenta_origen) AS id_usuario`,
      [estado, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Transferencia no encontrada" });
    }

    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, $2, $3, $4)`,
      [result.rows[0].id_usuario, `CAMBIO_ESTADO_TRANSFERENCIA_${id}_${estado}`, req.ip, getDispositivo(req)]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar la transferencia" });
  }
}
