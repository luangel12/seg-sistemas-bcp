import { Router } from "express";
import { getMisMovimientos } from "../controllers/movimientosController.js";

export const movimientosRouter = Router();

movimientosRouter.get("/", getMisMovimientos);
