import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/admin/usuarios", label: "Gestión de usuarios" },
  { to: "/admin/logs", label: "Visor de logs" },
  { to: "/admin/cuentas", label: "Gestión de cuentas" },
  { to: "/admin/transferencias", label: "Gestión de transferencias" },
];

export function AdminLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="badge-square" />
          bcp admin
        </div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            {link.label}
          </NavLink>
        ))}
        <div className="sidebar-footer">
          <button className="btn-logout" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <h1>Panel administrativo</h1>
          <span className="user-tag">
            {usuario?.nombres} {usuario?.apellidos} · {usuario?.tipo_usuario}
          </span>
        </header>
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
