import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function ProtectedRoute({ children, adminOnly = false }) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to={adminOnly ? "/admin/login" : "/login"} replace />;
  }

  const esAdmin = ["ADMIN", "DESARROLLADOR"].includes(usuario.tipo_usuario);

  if (adminOnly && !esAdmin) {
    return <Navigate to="/login" replace />;
  }
  if (!adminOnly && esAdmin) {
    return <Navigate to="/admin/usuarios" replace />;
  }

  return children;
}
