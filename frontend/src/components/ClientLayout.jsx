import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/perfil", label: "Perfil" },
  { to: "/cuentas", label: "Mis cuentas" },
  { to: "/tarjetas", label: "Mis tarjetas" },
  { to: "/transferencias/nueva", label: "Nueva transferencia" },
  { to: "/movimientos", label: "Historial de movimientos" },
];

export function ClientLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="badge-square" />
          bcp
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
          <h1>Banca por Internet</h1>
          <span className="user-tag">
            {usuario?.nombres} {usuario?.apellidos}
          </span>
        </header>
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
