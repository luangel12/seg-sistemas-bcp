import { useEffect, useState } from "react";
import { api } from "../api.js";

export function NuevaTransferenciaPage() {
  const [cuentas, setCuentas] = useState([]);
  const [idCuentaOrigen, setIdCuentaOrigen] = useState("");
  const [numeroCuentaDestino, setNumeroCuentaDestino] = useState("");
  const [monto, setMonto] = useState("");
  const [concepto, setConcepto] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getCuentas().then((data) => {
      setCuentas(data);
      if (data.length > 0) setIdCuentaOrigen(String(data[0].id_cuenta));
    });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setLoading(true);
    try {
      const resultado = await api.crearTransferencia({
        id_cuenta_origen: Number(idCuentaOrigen),
        numero_cuenta_destino: numeroCuentaDestino,
        monto: Number(monto),
        concepto,
      });
      setMensaje(`Transferencia completada. Nuevo saldo: S/ ${Number(resultado.saldo_origen).toFixed(2)}`);
      setNumeroCuentaDestino("");
      setMonto("");
      setConcepto("");
      const data = await api.getCuentas();
      setCuentas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2>Nueva transferencia</h2>
        {error && <div className="error-message">{error}</div>}
        {mensaje && <div className="success-message">{mensaje}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Cuenta de origen</label>
            <select value={idCuentaOrigen} onChange={(e) => setIdCuentaOrigen(e.target.value)} required>
              {cuentas.map((c) => (
                <option key={c.id_cuenta} value={c.id_cuenta}>
                  {c.numero_cuenta} · {c.tipo} · {c.moneda} {Number(c.saldo).toFixed(2)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Número de cuenta destino</label>
            <input
              value={numeroCuentaDestino}
              onChange={(e) => setNumeroCuentaDestino(e.target.value)}
              placeholder="Ej. 19100112345701"
              required
            />
          </div>
          <div className="form-group">
            <label>Monto</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Concepto (opcional)</label>
            <input value={concepto} onChange={(e) => setConcepto(e.target.value)} />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Procesando..." : "Transferir"}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Recomendaciones</h2>
        <ul style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.8 }}>
          <li>Verifica el número de cuenta destino antes de confirmar.</li>
          <li>Las transferencias entre cuentas propias del banco son inmediatas.</li>
          <li>El monto se descuenta de tu saldo disponible en la cuenta de origen.</li>
        </ul>
      </div>
    </div>
  );
}
