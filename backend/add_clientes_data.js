import bcrypt from "bcryptjs";
import { pool } from "./src/db.js";

async function addClientesData() {
  const clientes = await pool.query(
    `SELECT id_usuario FROM users WHERE email LIKE 'cliente%@example.com' ORDER BY id_usuario`
  );
  const userIds = clientes.rows.map((r) => r.id_usuario);
  console.log("Clientes encontrados:", userIds.length);

  const tipos = ["AHORROS", "CORRIENTE"];
  const monedas = ["PEN", "USD"];
  const tarjetaTipos = ["DEBITO", "CREDITO"];
  const bancos = ["BCP", "BBVA", "Interbank", "Scotiabank"];

  const cuentaIds = [];

  for (let i = 0; i < userIds.length; i++) {
    const idUsuario = userIds[i];
    const numeroCuenta = `191002${String(200000 + i)}`;
    const cci = `002191002${String(200000 + i)}0${i % 10}`;
    const tipo = tipos[i % tipos.length];
    const moneda = monedas[i % monedas.length];
    const saldo = 800 + i * 260.75;

    // cuenta
    const cuentaResult = await pool.query(
      `INSERT INTO cuentas (id_usuario, numero_cuenta, cci, tipo, moneda, saldo)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (numero_cuenta) DO UPDATE SET saldo = EXCLUDED.saldo
       RETURNING id_cuenta`,
      [idUsuario, numeroCuenta, cci, tipo, moneda, saldo]
    );
    const idCuenta = cuentaResult.rows[0].id_cuenta;
    cuentaIds.push(idCuenta);

    // tarjeta
    const numeroTarjeta = `455102${String(2000000000 + i)}`;
    const cvvHash = await bcrypt.hash(String(200 + i), 10);
    await pool.query(
      `INSERT INTO tarjetas (id_cuenta, numero_tarjeta, tipo, fecha_vencimiento, cvv_hash)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (numero_tarjeta) DO NOTHING`,
      [idCuenta, numeroTarjeta, tarjetaTipos[i % tarjetaTipos.length], `20${29 + (i % 4)}-${String((i % 12) + 1).padStart(2, "0")}-15`, cvvHash]
    );

    // beneficiario (referencia a otro cliente nuevo, ciclico)
    const otro = userIds[(i + 1) % userIds.length];
    const numeroCuentaBenef = `191002${String(200000 + ((i + 1) % userIds.length))}`;
    const existeBenef = await pool.query(
      `SELECT 1 FROM beneficiarios WHERE id_usuario = $1 AND numero_cuenta = $2`,
      [idUsuario, numeroCuentaBenef]
    );
    if (existeBenef.rowCount === 0) {
      await pool.query(
        `INSERT INTO beneficiarios (id_usuario, alias, titular, banco, numero_cuenta, cci)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [idUsuario, `Contacto ${i + 1}`, `Cliente Beneficiario ${i + 1}`, bancos[i % bancos.length], numeroCuentaBenef, `002${numeroCuentaBenef}0${i % 10}`]
      );
    }

    // movimiento inicial (deposito de apertura)
    await pool.query(
      `INSERT INTO movimientos (id_cuenta, id_transferencia, tipo, monto, saldo_resultante, descripcion)
       VALUES ($1, NULL, 'DEPOSITO', $2, $2, 'Deposito de apertura de cuenta')`,
      [idCuenta, saldo]
    );

    // prestamo + pago
    const montoPrestamo = 2000 + i * 300;
    const prestamoResult = await pool.query(
      `INSERT INTO prestamos (id_usuario, monto, tasa_interes, cuotas, saldo_pendiente, estado)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVO')
       RETURNING id_prestamo`,
      [idUsuario, montoPrestamo, 12 + (i % 6), 12, montoPrestamo * 0.85]
    );
    const idPrestamo = prestamoResult.rows[0].id_prestamo;

    await pool.query(
      `INSERT INTO pagos_prestamo (id_prestamo, id_cuenta, monto)
       VALUES ($1, $2, $3)`,
      [idPrestamo, idCuenta, 150 + i * 10]
    );

    // log de auditoria
    await pool.query(
      `INSERT INTO logs_auditoria (id_usuario, accion, ip, dispositivo)
       VALUES ($1, 'LOGIN', $2, $3)`,
      [idUsuario, `190.15.${i}.${20 + i}`, i % 2 === 0 ? "Chrome / Android" : "Firefox / Windows"]
    );
  }

  console.log("Cuentas creadas:", cuentaIds.length);
  console.log("Tarjetas, beneficiarios, movimientos, prestamos, pagos y logs generados para cada cliente nuevo.");
}

addClientesData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });
