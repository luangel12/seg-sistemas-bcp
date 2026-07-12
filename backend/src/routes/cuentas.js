import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getMisCuentas, getCuentaById } from "../controllers/cuentasController.js";

export const cuentasRouter = Router();

cuentasRouter.use(authMiddleware);
cuentasRouter.get("/", getMisCuentas);
cuentasRouter.get("/:id", getCuentaById);
