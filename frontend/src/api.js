const BASE_URL = "/api";

function getUsuario() {
  const raw = localStorage.getItem("usuario");
  return raw ? JSON.parse(raw) : null;
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || "Error en la solicitud");
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  loginAdmin: (email, password) =>
    request("/auth/login-admin", { method: "POST", body: JSON.stringify({ email, password }) }),

  getPerfil: () => request(`/perfil?id_usuario=${getUsuario()?.id_usuario}`),
  updatePerfil: (data) =>
    request("/perfil", { method: "PUT", body: JSON.stringify({ ...data, id_usuario: getUsuario()?.id_usuario }) }),

  getCuentas: () => request(`/cuentas?id_usuario=${getUsuario()?.id_usuario}`),
  getCuenta: (id) => request(`/cuentas/${id}`),

  getTarjetas: () => request(`/tarjetas?id_usuario=${getUsuario()?.id_usuario}`),

  getMovimientos: (idCuenta) =>
    request(`/movimientos?id_usuario=${getUsuario()?.id_usuario}${idCuenta ? `&id_cuenta=${idCuenta}` : ""}`),

  getTransferencias: () => request(`/transferencias?id_usuario=${getUsuario()?.id_usuario}`),
  crearTransferencia: (data) =>
    request("/transferencias", {
      method: "POST",
      body: JSON.stringify({ ...data, id_usuario: getUsuario()?.id_usuario }),
    }),

  admin: {
    getUsuarios: () => request("/admin/usuarios"),
    getUsuario: (id) => request(`/admin/usuarios/${id}`),
    updateEstadoUsuario: (id, estado) =>
      request(`/admin/usuarios/${id}/estado`, { method: "PUT", body: JSON.stringify({ estado }) }),

    getLogs: (idUsuario) => request(`/admin/logs${idUsuario ? `?id_usuario=${idUsuario}` : ""}`),

    getCuentas: () => request("/admin/cuentas"),
    updateEstadoCuenta: (id, estado) =>
      request(`/admin/cuentas/${id}/estado`, { method: "PUT", body: JSON.stringify({ estado }) }),

    getTransferencias: () => request("/admin/transferencias"),
    updateEstadoTransferencia: (id, estado) =>
      request(`/admin/transferencias/${id}/estado`, { method: "PUT", body: JSON.stringify({ estado }) }),
  },
};
