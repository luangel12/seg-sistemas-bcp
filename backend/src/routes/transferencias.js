import { Router } from "express";
import { getMisTransferencias, crearTransferencia } from "../controllers/transferenciasController.js";

export const transferenciasRouter = Router();

transferenciasRouter.get("/", getMisTransferencias);
transferenciasRouter.post("/", crearTransferencia);
