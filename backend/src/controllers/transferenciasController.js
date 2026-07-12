import { pool } from "../db.js";
import { getDispositivo } from "../utils/dispositivo.js";

export async function getMisTransferencias(req, res) {
  const { id_usuario } = req.query;
  try {
    const result = await pool.query(
      `SELECT tr.id_transferencia, tr.monto, tr.moneda, tr.concepto, tr.fecha, tr.estado,
              co.numero_cuenta AS cuenta_origen, cd.numero_cuenta AS cuenta_destino
       FROM transferencias tr
       JOIN cuentas co ON co.id_cuenta = tr.id_cuenta_origen
       JOIN cuentas cd ON cd.id_cuenta = tr.id_cuenta_destino
       WHERE co.id_usuario = $1 OR cd.id_usuario = $1
       ORDER BY tr.fecha DESC`,
      [id_usuario]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener las transferencias" });
  }
}

export async function crearTransferencia(req, res) {
  const { id_usuario, id_cuenta_origen, numero_cuenta_destino, monto, concepto } = req.body;

  if (!id_cuenta_origen || !numero_cuenta_destino || !monto || monto <= 0) {
    return res.status(400).json({ error: "Datos de transferencia inválidos" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const origenResult = await client.query(
      "SELECT * FROM cuentas WHERE id_cuenta = $1 AND id_usuario = $2 FOR UPDATE",
      [id_cuenta_origen, id_usuario]
    );
    const origen = origenResult.rows[0];
    if (!origen) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Cuenta de origen no encontrada" });
    }
    if (origen.estado !== "ACTIVA") {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "La cuenta de origen no está activa" });
    }
    if (Number(origen.saldo) < Number(monto)) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Saldo insuficiente" });
    }

    const destinoResult = await client.query(
      "SELECT * FROM cuentas WHERE numero_cuenta = $1 FOR UPDATE",
      [numero_cuenta_destino]
    );
    const destino = destinoResult.rows[0];
    if (!destino) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Cuenta de destino no encontrada" });
    }
    if (destino.id_cuenta === origen.id_cuenta) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "La cuenta de destino debe ser distinta a la de origen" });
    }

    const nuevoSaldoOrigen = Number(origen.saldo) - Number(monto);
    const nuevoSaldoDestino = Number(destino.saldo) + Number(monto);

    await client.query("UPDATE cuentas SET saldo = $1 WHERE id_cuenta = $2", [nuevoSaldoOrigen, origen.id_cuenta]);
    await client.query("UPDATE cuentas SET saldo = $1 WHERE id_cuenta = $2", [nuevoSaldoDestino, destino.id_cuenta]);

    const transferenciaResult = await client.query(
      `INSERT INTO transferencias (id_cuenta_origen, id_cuenta_destino, monto, moneda, concepto, estado)
       VALUES ($1, $2, $3, $4, $5, 'COMPLETADA')
       RETURNING id_transferencia`,
      [origen.id_cuenta, destino.id_cuenta, monto, origen.moneda, concepto || null]
    );
    const idTransferencia = transferenciaResult.rows[0].id_transferencia;

    await client.query(
      `INSERT INTO movimientos (id_cuenta, id_transferencia, tipo, monto, saldo_resultante, descripcion)
       VALUES
        ($1, $3, 'TRANSFERENCIA', $4, $6, 'Transferencia enviada'),
        ($2, $3, 'TRANSFERENCIA', $5, $7, 'Transferencia recibida')`,
      [origen.id_cuenta, destino.id_cuenta, idTransferencia, -monto, monto, nuevoSaldoOrigen, nuevoSaldoDestino]
    );

    await client.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo) VALUES ($1, 'TRANSFERENCIA', $2, $3)`,
      [id_usuario, req.ip, getDispositivo(req)]
    );

    await client.query("COMMIT");
    res.status(201).json({ id_transferencia: idTransferencia, saldo_origen: nuevoSaldoOrigen });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Error al procesar la transferencia" });
  } finally {
    client.release();
  }
}
