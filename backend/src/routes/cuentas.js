import { Router } from "express";
import { getMisCuentas, getCuentaById } from "../controllers/cuentasController.js";

export const cuentasRouter = Router();

cuentasRouter.get("/", getMisCuentas);
cuentasRouter.get("/:id", getCuentaById);
