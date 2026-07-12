import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getMisTarjetas } from "../controllers/tarjetasController.js";

export const tarjetasRouter = Router();

tarjetasRouter.use(authMiddleware);
tarjetasRouter.get("/", getMisTarjetas);
