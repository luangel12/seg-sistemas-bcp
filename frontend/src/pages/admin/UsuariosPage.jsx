import { useEffect, useState } from "react";
import { api } from "../../api.js";

const badgeClass = { ACTIVO: "badge-success", BLOQUEADO: "badge-danger", INACTIVO: "badge-neutral" };

export function UsuariosAdminPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState("");

  function cargar() {
    api.admin.getUsuarios().then(setUsuarios).catch((err) => setError(err.message));
  }

  useEffect(() => {
    cargar();
  }, []);

  async function cambiarEstado(id, estado) {
    try {
      await api.admin.updateEstadoUsuario(id, estado);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Gestión de usuarios</h2>
      {error && <div className="error-message">{error}</div>}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id_usuario}>
              <td>{u.id_usuario}</td>
              <td>{u.nombres} {u.apellidos}</td>
              <td>{u.email}</td>
              <td>{u.tipo_usuario}</td>
              <td><span className={`badge ${badgeClass[u.estado] || "badge-neutral"}`}>{u.estado}</span></td>
              <td>
                {u.estado !== "BLOQUEADO" ? (
                  <button className="btn-secondary" onClick={() => cambiarEstado(u.id_usuario, "BLOQUEADO")}>
                    Bloquear
                  </button>
                ) : (
                  <button className="btn-secondary" onClick={() => cambiarEstado(u.id_usuario, "ACTIVO")}>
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
