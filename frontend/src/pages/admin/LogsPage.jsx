import { useEffect, useState } from "react";
import { api } from "../../api.js";

export function LogsAdminPage() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.admin.getLogs().then(setLogs).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="card">
      <h2>Visor de logs de auditoría</h2>
      {error && <div className="error-message">{error}</div>}
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Usuario</th>
            <th>Acción</th>
            <th>IP</th>
            <th>Dispositivo</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id_log}>
              <td>{new Date(l.fecha).toLocaleString("es-PE")}</td>
              <td>{l.nombres} {l.apellidos} ({l.email})</td>
              <td>{l.accion}</td>
              <td>{l.ip}</td>
              <td>{l.dispositivo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
