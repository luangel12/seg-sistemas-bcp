import { useEffect, useState } from "react";
import { api } from "../api.js";

const badgeClass = { ACTIVA: "badge-success", BLOQUEADA: "badge-danger", VENCIDA: "badge-warning" };

function maskNumero(numero) {
  return `•••• •••• •••• ${numero.slice(-4)}`;
}

export function TarjetasPage() {
  const [tarjetas, setTarjetas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getTarjetas().then(setTarjetas).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Mis tarjetas</h2>
      {error && <div className="error-message">{error}</div>}
      <div className="grid grid-3">
        {tarjetas.map((t) => (
          <div
            className="card"
            key={t.id_tarjeta}
            style={{
              background: "linear-gradient(135deg, var(--bcp-purple) 0%, var(--bcp-purple-dark) 100%)",
              color: "#fff",
              border: "none",
            }}
          >
            <h2 style={{ color: "rgba(255,255,255,0.7)" }}>{t.tipo}</h2>
            <div style={{ fontSize: 20, letterSpacing: "0.08em", margin: "16px 0" }}>
              {maskNumero(t.numero_tarjeta)}
            </div>
            <p style={{ fontSize: 13, opacity: 0.85 }}>Cuenta: {t.numero_cuenta} ({t.tipo_cuenta})</p>
            <p style={{ fontSize: 13, opacity: 0.85 }}>
              Vence: {new Date(t.fecha_vencimiento).toLocaleDateString("es-PE", { month: "2-digit", year: "numeric" })}
            </p>
            <span className={`badge ${badgeClass[t.estado] || "badge-neutral"}`}>{t.estado}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
