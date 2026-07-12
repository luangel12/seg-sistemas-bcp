import { useEffect, useState } from "react";
import { api } from "../api.js";

export function PerfilPage() {
  const [perfil, setPerfil] = useState(null);
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    api
      .getPerfil()
      .then((p) => {
        setPerfil(p);
        setTelefono(p.telefono || "");
        setDireccion(p.direccion || "");
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMensaje("");
    try {
      const actualizado = await api.updatePerfil({ telefono, direccion });
      setPerfil((prev) => ({ ...prev, ...actualizado }));
      setMensaje("Datos actualizados correctamente");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!perfil) return <p>Cargando perfil...</p>;

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2>Datos personales</h2>
        <p><strong>Nombres:</strong> {perfil.nombres} {perfil.apellidos}</p>
        <p><strong>DNI:</strong> {perfil.dni}</p>
        <p><strong>Usuario:</strong> {perfil.username}</p>
        <p><strong>Email:</strong> {perfil.email}</p>
        <p><strong>Tipo de usuario:</strong> {perfil.tipo_usuario}</p>
        <p><strong>Estado:</strong> <span className="badge badge-success">{perfil.estado}</span></p>
        <p><strong>Miembro desde:</strong> {new Date(perfil.fecha_registro).toLocaleDateString("es-PE")}</p>
      </div>

      <div className="card">
        <h2>Editar contacto</h2>
        {error && <div className="error-message">{error}</div>}
        {mensaje && <div className="success-message">{mensaje}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Teléfono</label>
            <input value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Dirección</label>
            <input value={direccion} onChange={(e) => setDireccion(e.target.value)} />
          </div>
          <button className="btn-primary" type="submit">Guardar cambios</button>
        </form>
      </div>
    </div>
  );
}
