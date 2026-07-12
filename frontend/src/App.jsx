import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { ClientLayout } from "./components/ClientLayout.jsx";
import { AdminLayout } from "./components/AdminLayout.jsx";

import { LoginPage } from "./pages/LoginPage.jsx";
import { AdminLoginPage } from "./pages/AdminLoginPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { PerfilPage } from "./pages/PerfilPage.jsx";
import { CuentasPage } from "./pages/CuentasPage.jsx";
import { TarjetasPage } from "./pages/TarjetasPage.jsx";
import { NuevaTransferenciaPage } from "./pages/NuevaTransferenciaPage.jsx";
import { MovimientosPage } from "./pages/MovimientosPage.jsx";

import { UsuariosAdminPage } from "./pages/admin/UsuariosPage.jsx";
import { LogsAdminPage } from "./pages/admin/LogsPage.jsx";
import { CuentasAdminPage } from "./pages/admin/CuentasAdminPage.jsx";
import { TransferenciasAdminPage } from "./pages/admin/TransferenciasAdminPage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <ClientLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/perfil" element={<PerfilPage />} />
          <Route path="/cuentas" element={<CuentasPage />} />
          <Route path="/tarjetas" element={<TarjetasPage />} />
          <Route path="/transferencias/nueva" element={<NuevaTransferenciaPage />} />
          <Route path="/movimientos" element={<MovimientosPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/usuarios" element={<UsuariosAdminPage />} />
          <Route path="/admin/logs" element={<LogsAdminPage />} />
          <Route path="/admin/cuentas" element={<CuentasAdminPage />} />
          <Route path="/admin/transferencias" element={<TransferenciasAdminPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
