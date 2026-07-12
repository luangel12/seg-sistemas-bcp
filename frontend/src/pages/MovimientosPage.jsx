import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";

export function MovimientosPage() {
  const [searchParams] = useSearchParams();
  const idCuenta = searchParams.get("id_cuenta") || "";
  const [movimientos, setMovimientos] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [filtro, setFiltro] = useState(idCuenta);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCuentas().then(setCuentas).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    api
      .getMovimientos(filtro || undefined)
      .then(setMovimientos)
      .catch((err) => setError(err.message));
  }, [filtro]);

  return (
    <div className="card">
      <h2>Historial de movimientos</h2>
      {error && <div className="error-message">{error}</div>}
      <div className="form-group" style={{ maxWidth: 320 }}>
        <label>Filtrar por cuenta</label>
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todas mis cuentas</option>
          {cuentas.map((c) => (
            <option key={c.id_cuenta} value={c.id_cuenta}>
              {c.numero_cuenta} · {c.tipo}
            </option>
          ))}
        </select>
      </div>
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Cuenta</th>
            <th>Tipo</th>
            <th>Monto</th>
            <th>Saldo resultante</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          {movimientos.map((m) => (
            <tr key={m.id_movimiento}>
              <td>{new Date(m.fecha).toLocaleString("es-PE")}</td>
              <td>{m.numero_cuenta}</td>
              <td>{m.tipo}</td>
              <td style={{ color: Number(m.monto) < 0 ? "var(--danger)" : "var(--success)" }}>
                {Number(m.monto).toLocaleString("es-PE", { minimumFractionDigits: 2 })}
              </td>
              <td>{Number(m.saldo_resultante).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</td>
              <td>{m.descripcion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
