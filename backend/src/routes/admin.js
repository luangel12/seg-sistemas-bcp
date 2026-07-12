import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { getUsuarios, getUsuarioById, updateEstadoUsuario } from "../controllers/admin/usuariosController.js";
import { getLogs } from "../controllers/admin/logsController.js";
import { getCuentas, updateEstadoCuenta } from "../controllers/admin/cuentasAdminController.js";
import {
  getTransferencias,
  updateEstadoTransferencia,
} from "../controllers/admin/transferenciasAdminController.js";

export const adminRouter = Router();

adminRouter.use(authMiddleware, requireAdmin);

// Gestión de usuarios
adminRouter.get("/usuarios", getUsuarios);
adminRouter.get("/usuarios/:id", getUsuarioById);
adminRouter.put("/usuarios/:id/estado", updateEstadoUsuario);

// Visor de logs
adminRouter.get("/logs", getLogs);

// Gestión de cuentas
adminRouter.get("/cuentas", getCuentas);
adminRouter.put("/cuentas/:id/estado", updateEstadoCuenta);

// Gestión de transferencias
adminRouter.get("/transferencias", getTransferencias);
adminRouter.put("/transferencias/:id/estado", updateEstadoTransferencia);
