import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getMisTransferencias, crearTransferencia } from "../controllers/transferenciasController.js";

export const transferenciasRouter = Router();

transferenciasRouter.use(authMiddleware);
transferenciasRouter.get("/", getMisTransferencias);
transferenciasRouter.post("/", crearTransferencia);
