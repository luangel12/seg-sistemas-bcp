import { useEffect, useState } from "react";
import { api } from "../../api.js";

const badgeClass = { ACTIVA: "badge-success", BLOQUEADA: "badge-danger", CERRADA: "badge-neutral" };

export function CuentasAdminPage() {
  const [cuentas, setCuentas] = useState([]);
  const [error, setError] = useState("");

  function cargar() {
    api.admin.getCuentas().then(setCuentas).catch((err) => setError(err.message));
  }

  useEffect(() => {
    cargar();
  }, []);

  async function cambiarEstado(id, estado) {
    try {
      await api.admin.updateEstadoCuenta(id, estado);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Gestión de cuentas</h2>
      {error && <div className="error-message">{error}</div>}
      <table>
        <thead>
          <tr>
            <th>N° cuenta</th>
            <th>Titular</th>
            <th>Tipo</th>
            <th>Saldo</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {cuentas.map((c) => (
            <tr key={c.id_cuenta}>
              <td>{c.numero_cuenta}</td>
              <td>{c.nombres} {c.apellidos}</td>
              <td>{c.tipo} · {c.moneda}</td>
              <td>{Number(c.saldo).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</td>
              <td><span className={`badge ${badgeClass[c.estado] || "badge-neutral"}`}>{c.estado}</span></td>
              <td>
                {c.estado !== "BLOQUEADA" ? (
                  <button className="btn-secondary" onClick={() => cambiarEstado(c.id_cuenta, "BLOQUEADA")}>
                    Bloquear
                  </button>
                ) : (
                  <button className="btn-secondary" onClick={() => cambiarEstado(c.id_cuenta, "ACTIVA")}>
                    Activar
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
