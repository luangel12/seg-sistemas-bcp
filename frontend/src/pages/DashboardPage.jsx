import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function formatMoney(saldo, moneda) {
  const symbol = moneda === "USD" ? "US$" : "S/";
  return `${symbol} ${Number(saldo).toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
}

export function DashboardPage() {
  const { usuario } = useAuth();
  const [cuentas, setCuentas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getCuentas(), api.getMovimientos()])
      .then(([c, m]) => {
        setCuentas(c);
        setMovimientos(m.slice(0, 5));
      })
      .catch((err) => setError(err.message));
  }, []);

  const saldoTotalPEN = cuentas
    .filter((c) => c.moneda === "PEN")
    .reduce((sum, c) => sum + Number(c.saldo), 0);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Hola, {usuario?.nombres} 👋</h2>
      {error && <div className="error-message">{error}</div>}

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <h2>Saldo total (PEN)</h2>
          <div className="amount">S/ {saldoTotalPEN.toLocaleString("es-PE", { minimumFractionDigits: 2 })}</div>
          <div className="sub">Suma de cuentas en soles</div>
        </div>
        <div className="card stat-card">
          <h2>Cuentas activas</h2>
          <div className="amount">{cuentas.length}</div>
          <div className="sub">Cuentas registradas a tu nombre</div>
        </div>
        <div className="card stat-card">
          <h2>Últimos movimientos</h2>
          <div className="amount">{movimientos.length}</div>
          <div className="sub">Movimientos recientes</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>Mis cuentas</h2>
          <table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Tipo</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cuentas.map((c) => (
                <tr key={c.id_cuenta}>
                  <td>{c.numero_cuenta}</td>
                  <td>{c.tipo}</td>
                  <td>{formatMoney(c.saldo, c.moneda)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2>Movimientos recientes</h2>
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Monto</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((m) => (
                <tr key={m.id_movimiento}>
                  <td>{m.tipo}</td>
                  <td>{Number(m.monto).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</td>
                  <td>{new Date(m.fecha).toLocaleDateString("es-PE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
