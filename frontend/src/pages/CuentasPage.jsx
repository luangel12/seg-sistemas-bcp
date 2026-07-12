import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const badgeClass = { ACTIVA: "badge-success", BLOQUEADA: "badge-danger", CERRADA: "badge-neutral" };

export function CuentasPage() {
  const [cuentas, setCuentas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCuentas().then(setCuentas).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Mis cuentas</h2>
      {error && <div className="error-message">{error}</div>}
      <div className="grid grid-2">
        {cuentas.map((c) => (
          <div className="card" key={c.id_cuenta}>
            <h2>{c.tipo} · {c.moneda}</h2>
            <div className="amount">
              {c.moneda === "USD" ? "US$" : "S/"} {Number(c.saldo).toLocaleString("es-PE", { minimumFractionDigits: 2 })}
            </div>
            <p className="sub">N° cuenta: {c.numero_cuenta}</p>
            <p className="sub">CCI: {c.cci}</p>
            <p>
              <span className={`badge ${badgeClass[c.estado] || "badge-neutral"}`}>{c.estado}</span>
            </p>
            <Link className="btn-secondary" to={`/movimientos?id_cuenta=${c.id_cuenta}`}>
              Ver movimientos
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
