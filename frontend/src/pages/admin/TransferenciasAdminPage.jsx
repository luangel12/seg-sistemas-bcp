import { useEffect, useState } from "react";
import { api } from "../../api.js";

const badgeClass = { COMPLETADA: "badge-success", PENDIENTE: "badge-warning", RECHAZADA: "badge-danger" };

export function TransferenciasAdminPage() {
  const [transferencias, setTransferencias] = useState([]);
  const [error, setError] = useState("");

  function cargar() {
    api.admin.getTransferencias().then(setTransferencias).catch((err) => setError(err.message));
  }

  useEffect(() => {
    cargar();
  }, []);

  async function cambiarEstado(id, estado) {
    try {
      await api.admin.updateEstadoTransferencia(id, estado);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Gestión de transferencias</h2>
      {error && <div className="error-message">{error}</div>}
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Origen</th>
            <th>Destino</th>
            <th>Monto</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {transferencias.map((t) => (
            <tr key={t.id_transferencia}>
              <td>{new Date(t.fecha).toLocaleString("es-PE")}</td>
              <td>{t.cuenta_origen} ({t.usuario_origen})</td>
              <td>{t.cuenta_destino} ({t.usuario_destino})</td>
              <td>{t.moneda} {Number(t.monto).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</td>
              <td><span className={`badge ${badgeClass[t.estado] || "badge-neutral"}`}>{t.estado}</span></td>
              <td>
                {t.estado !== "RECHAZADA" && (
                  <button className="btn-secondary" onClick={() => cambiarEstado(t.id_transferencia, "RECHAZADA")}>
                    Rechazar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
