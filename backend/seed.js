import bcrypt from "bcryptjs";
import { pool } from "./src/db.js";

const NOMBRES = [
  ["Juan Carlos", "Perez Gomez"],
  ["Maria Elena", "Torres Diaz"],
  ["Luis Alberto", "Ramirez Soto"],
  ["Ana Lucia", "Fernandez Vega"],
  ["Carlos Andres", "Mendoza Rios"],
  ["Diana Patricia", "Castillo Leon"],
  ["Jorge Luis", "Huaman Quispe"],
  ["Rosa Maria", "Salazar Chavez"],
  ["Pedro Pablo", "Alvarado Cruz"],
  ["Lucia Fernanda", "Rojas Paredes"],
];

async function seed() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  // ---------- USERS (10) ----------
  const userIds = [];
  for (let i = 0; i < NOMBRES.length; i++) {
    const [nombres, apellidos] = NOMBRES[i];
    const dni = String(71000000 + i);
    const email = `usuario${i + 1}@example.com`;
    const username = `user${i + 1}`;
    const tipo_usuario = i === 8 ? "ADMIN" : i === 9 ? "DESARROLLADOR" : "CLIENTE";

    const result = await pool.query(
      `INSERT INTO users (nombres, apellidos, dni, telefono, email, direccion, username, password_hash, tipo_usuario)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET nombres = EXCLUDED.nombres
       RETURNING id_usuario`,
      [nombres, apellidos, dni, `9${String(80000000 + i)}`, email, `Av. Principal ${100 + i}, Lima`, username, passwordHash, tipo_usuario]
    );
    userIds.push(result.rows[0].id_usuario);
  }
  console.log("Usuarios insertados:", userIds.length);

  // ---------- CUENTAS (12) ----------
  const tipos = ["AHORROS", "CORRIENTE"];
  const monedas = ["PEN", "USD"];
  const cuentaIds = [];
  for (let i = 0; i < 12; i++) {
    const idUsuario = userIds[i % userIds.length];
    const numeroCuenta = `191001${String(100000 + i)}`;
    const cci = `002191001${String(100000 + i)}0${i % 10}`;
    const tipo = tipos[i % tipos.length];
    const moneda = monedas[i % monedas.length];
    const saldo = 500 + i * 375.5;

    const result = await pool.query(
      `INSERT INTO cuentas (id_usuario, numero_cuenta, cci, tipo, moneda, saldo)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (numero_cuenta) DO UPDATE SET saldo = EXCLUDED.saldo
       RETURNING id_cuenta`,
      [idUsuario, numeroCuenta, cci, tipo, moneda, saldo]
    );
    cuentaIds.push(result.rows[0].id_cuenta);
  }
  console.log("Cuentas insertadas:", cuentaIds.length);

  // ---------- TARJETAS (12) ----------
  const tarjetaTipos = ["DEBITO", "CREDITO"];
  for (let i = 0; i < 12; i++) {
    const idCuenta = cuentaIds[i % cuentaIds.length];
    const numeroTarjeta = `455101${String(1000000000 + i)}`;
    const tipo = tarjetaTipos[i % tarjetaTipos.length];
    const vencimiento = `20${28 + (i % 5)}-${String((i % 12) + 1).padStart(2, "0")}-28`;
    const cvvHash = await bcrypt.hash(String(100 + i), 10);

    await pool.query(
      `INSERT INTO tarjetas (id_cuenta, numero_tarjeta, tipo, fecha_vencimiento, cvv_hash)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (numero_tarjeta) DO NOTHING`,
      [idCuenta, numeroTarjeta, tipo, vencimiento, cvvHash]
    );
  }
  console.log("Tarjetas insertadas: 12");

  // ---------- BENEFICIARIOS (12) ----------
  const bancos = ["BCP", "BBVA", "Interbank", "Scotiabank"];
  for (let i = 0; i < 12; i++) {
    const idUsuario = userIds[i % userIds.length];
    const numeroCuenta = `19100199${String(1000 + i)}`;
    const existe = await pool.query(
      `SELECT 1 FROM beneficiarios WHERE id_usuario = $1 AND numero_cuenta = $2`,
      [idUsuario, numeroCuenta]
    );
    if (existe.rowCount === 0) {
      const [nombres, apellidos] = NOMBRES[(i + 3) % NOMBRES.length];
      await pool.query(
        `INSERT INTO beneficiarios (id_usuario, alias, titular, banco, numero_cuenta, cci)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [idUsuario, `${nombres.split(" ")[0]}`, `${nombres} ${apellidos}`, bancos[i % bancos.length], numeroCuenta, `002${numeroCuenta}0${i % 10}`]
      );
    }
  }
  console.log("Beneficiarios insertados: 12");

  // ---------- TRANSFERENCIAS + MOVIMIENTOS (12 transferencias, ~24+ movimientos) ----------
  const transferenciaIds = [];
  for (let i = 0; i < 12; i++) {
    const origen = cuentaIds[i % cuentaIds.length];
    const destino = cuentaIds[(i + 1) % cuentaIds.length];
    const monto = 50 + i * 20.25;

    const result = await pool.query(
      `INSERT INTO transferencias (id_cuenta_origen, id_cuenta_destino, monto, moneda, concepto, estado)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_transferencia`,
      [origen, destino, monto, "PEN", `Transferencia de prueba ${i + 1}`, "COMPLETADA"]
    );
    transferenciaIds.push(result.rows[0].id_transferencia);

    await pool.query(
      `INSERT INTO movimientos (id_cuenta, id_transferencia, tipo, monto, saldo_resultante, descripcion)
       VALUES
        ($1, $3, 'TRANSFERENCIA', $4, 0, 'Transferencia enviada'),
        ($2, $3, 'TRANSFERENCIA', $4, 0, 'Transferencia recibida')`,
      [origen, destino, transferenciaIds[i], monto]
    );
  }
  console.log("Transferencias insertadas:", transferenciaIds.length);

  // depositos/retiros adicionales para reforzar movimientos
  for (let i = 0; i < 6; i++) {
    const idCuenta = cuentaIds[i % cuentaIds.length];
    const tipo = i % 2 === 0 ? "DEPOSITO" : "RETIRO";
    const monto = 100 + i * 50;
    await pool.query(
      `INSERT INTO movimientos (id_cuenta, id_transferencia, tipo, monto, saldo_resultante, descripcion)
       VALUES ($1, NULL, $2, $3, 0, $4)`,
      [idCuenta, tipo, monto, tipo === "DEPOSITO" ? "Deposito en agencia" : "Retiro en cajero"]
    );
  }
  const movCount = await pool.query("SELECT COUNT(*) FROM movimientos");
  console.log("Movimientos insertados (total en tabla):", movCount.rows[0].count);

  // ---------- PRESTAMOS (10) + PAGOS_PRESTAMO (12) ----------
  const prestamoIds = [];
  for (let i = 0; i < 10; i++) {
    const idUsuario = userIds[i % userIds.length];
    const monto = 3000 + i * 500;
    const result = await pool.query(
      `INSERT INTO prestamos (id_usuario, monto, tasa_interes, cuotas, saldo_pendiente, estado)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_prestamo`,
      [idUsuario, monto, 15 + (i % 5), 12, monto * 0.8, "ACTIVO"]
    );
    prestamoIds.push(result.rows[0].id_prestamo);
  }
  console.log("Prestamos insertados:", prestamoIds.length);

  for (let i = 0; i < 12; i++) {
    const idPrestamo = prestamoIds[i % prestamoIds.length];
    const idCuenta = cuentaIds[i % cuentaIds.length];
    await pool.query(
      `INSERT INTO pagos_prestamo (id_prestamo, id_cuenta, monto)
       VALUES ($1, $2, $3)`,
      [idPrestamo, idCuenta, 200 + i * 15]
    );
  }
  console.log("Pagos de prestamo insertados: 12");

  // ---------- NOTIFICACIONES (se mantienen, sin ampliar) ----------
  const notifCount = await pool.query("SELECT COUNT(*) FROM notificaciones");
  if (Number(notifCount.rows[0].count) === 0) {
    await pool.query(
      `INSERT INTO notificaciones (id_usuario, titulo, mensaje, leido)
       VALUES
        ($1, 'Transferencia enviada', 'Tu transferencia fue completada.', false),
        ($2, 'Transferencia recibida', 'Recibiste una transferencia.', false)`,
      [userIds[0], userIds[1]]
    );
  }
  console.log("Notificaciones: sin cambios (no se amplia esta tabla)");

  // ---------- LOGS_AUDITORIA (15) ----------
  const acciones = ["LOGIN", "TRANSFERENCIA", "CAMBIO_PASSWORD", "PAGO_PRESTAMO", "LOGOUT"];
  for (let i = 0; i < 15; i++) {
    const idUsuario = userIds[i % userIds.length];
    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo)
       VALUES ($1, $2, $3, $4)`,
      [idUsuario, acciones[i % acciones.length], `190.12.${i}.${10 + i}`, i % 2 === 0 ? "Chrome / Windows" : "Safari / iPhone"]
    );
  }
  console.log("Logs de auditoria insertados: 15");

  console.log("\nSeed completado. Password para todos los usuarios: Password123!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error en seed:", err);
    process.exit(1);
  });
