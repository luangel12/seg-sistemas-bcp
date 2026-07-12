import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getMisMovimientos } from "../controllers/movimientosController.js";

export const movimientosRouter = Router();

movimientosRouter.use(authMiddleware);
movimientosRouter.get("/", getMisMovimientos);
