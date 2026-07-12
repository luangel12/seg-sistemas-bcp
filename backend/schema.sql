-- Tipos ENUM
DO $$ BEGIN
  CREATE TYPE tipo_usuario_enum AS ENUM ('CLIENTE', 'ADMIN', 'DESARROLLADOR');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_usuario_enum AS ENUM ('ACTIVO', 'BLOQUEADO', 'INACTIVO');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_cuenta_enum AS ENUM ('AHORROS', 'CORRIENTE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE moneda_enum AS ENUM ('PEN', 'USD');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_cuenta_enum AS ENUM ('ACTIVA', 'BLOQUEADA', 'CERRADA');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_tarjeta_enum AS ENUM ('DEBITO', 'CREDITO');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_tarjeta_enum AS ENUM ('ACTIVA', 'BLOQUEADA', 'VENCIDA');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_transferencia_enum AS ENUM ('PENDIENTE', 'COMPLETADA', 'RECHAZADA');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_movimiento_enum AS ENUM ('DEPOSITO', 'RETIRO', 'TRANSFERENCIA', 'PAGO');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_prestamo_enum AS ENUM ('ACTIVO', 'PAGADO', 'VENCIDO');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Extender la tabla users existente (equivalente a la entidad "usuarios" del diagrama)
ALTER TABLE users RENAME COLUMN id TO id_usuario;
ALTER TABLE users RENAME COLUMN created_at TO fecha_registro;
ALTER TABLE users ADD COLUMN IF NOT EXISTS nombres VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS apellidos VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS dni CHAR(8) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS telefono VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS direccion VARCHAR(200);
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS tipo_usuario tipo_usuario_enum NOT NULL DEFAULT 'CLIENTE';
ALTER TABLE users ADD COLUMN IF NOT EXISTS estado estado_usuario_enum NOT NULL DEFAULT 'ACTIVO';

-- cuentas
CREATE TABLE IF NOT EXISTS cuentas (
  id_cuenta SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES users(id_usuario),
  numero_cuenta VARCHAR(20) UNIQUE NOT NULL,
  cci VARCHAR(20) UNIQUE NOT NULL,
  tipo tipo_cuenta_enum NOT NULL,
  moneda moneda_enum NOT NULL,
  saldo DECIMAL(15, 2) NOT NULL DEFAULT 0,
  estado estado_cuenta_enum NOT NULL DEFAULT 'ACTIVA',
  fecha_apertura TIMESTAMP DEFAULT NOW()
);

-- tarjetas
CREATE TABLE IF NOT EXISTS tarjetas (
  id_tarjeta SERIAL PRIMARY KEY,
  id_cuenta INTEGER NOT NULL REFERENCES cuentas(id_cuenta),
  numero_tarjeta VARCHAR(16) UNIQUE NOT NULL,
  tipo tipo_tarjeta_enum NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  cvv_hash VARCHAR(255) NOT NULL,
  estado estado_tarjeta_enum NOT NULL DEFAULT 'ACTIVA'
);

-- beneficiarios
CREATE TABLE IF NOT EXISTS beneficiarios (
  id_beneficiario SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES users(id_usuario),
  alias VARCHAR(100),
  titular VARCHAR(100) NOT NULL,
  banco VARCHAR(100) NOT NULL,
  numero_cuenta VARCHAR(20) NOT NULL,
  cci VARCHAR(20)
);

-- transferencias
CREATE TABLE IF NOT EXISTS transferencias (
  id_transferencia SERIAL PRIMARY KEY,
  id_cuenta_origen INTEGER NOT NULL REFERENCES cuentas(id_cuenta),
  id_cuenta_destino INTEGER NOT NULL REFERENCES cuentas(id_cuenta),
  monto DECIMAL(15, 2) NOT NULL,
  moneda moneda_enum NOT NULL,
  concepto VARCHAR(200),
  fecha TIMESTAMP DEFAULT NOW(),
  estado estado_transferencia_enum NOT NULL DEFAULT 'PENDIENTE'
);

-- movimientos
CREATE TABLE IF NOT EXISTS movimientos (
  id_movimiento SERIAL PRIMARY KEY,
  id_cuenta INTEGER NOT NULL REFERENCES cuentas(id_cuenta),
  id_transferencia INTEGER REFERENCES transferencias(id_transferencia),
  tipo tipo_movimiento_enum NOT NULL,
  monto DECIMAL(15, 2) NOT NULL,
  saldo_resultante DECIMAL(15, 2) NOT NULL,
  descripcion VARCHAR(200),
  fecha TIMESTAMP DEFAULT NOW()
);

-- prestamos
CREATE TABLE IF NOT EXISTS prestamos (
  id_prestamo SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES users(id_usuario),
  monto DECIMAL(15, 2) NOT NULL,
  tasa_interes DECIMAL(5, 2) NOT NULL,
  cuotas INTEGER NOT NULL,
  saldo_pendiente DECIMAL(15, 2) NOT NULL,
  estado estado_prestamo_enum NOT NULL DEFAULT 'ACTIVO'
);

-- pagos_prestamo
CREATE TABLE IF NOT EXISTS pagos_prestamo (
  id_pago SERIAL PRIMARY KEY,
  id_prestamo INTEGER NOT NULL REFERENCES prestamos(id_prestamo),
  id_cuenta INTEGER NOT NULL REFERENCES cuentas(id_cuenta),
  monto DECIMAL(15, 2) NOT NULL,
  fecha TIMESTAMP DEFAULT NOW()
);

-- notificaciones
CREATE TABLE IF NOT EXISTS notificaciones (
  id_notificacion SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES users(id_usuario),
  titulo VARCHAR(100),
  mensaje TEXT,
  leido BOOLEAN NOT NULL DEFAULT FALSE,
  fecha TIMESTAMP DEFAULT NOW()
);

-- logs_auditoria
CREATE TABLE IF NOT EXISTS logs_auditoria (
  id_log SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES users(id_usuario),
  accion VARCHAR(100),
  ip VARCHAR(45),
  dispositivo VARCHAR(100),
  fecha TIMESTAMP DEFAULT NOW()
);
