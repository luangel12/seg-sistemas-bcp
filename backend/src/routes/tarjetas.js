import { Router } from "express";
import { getMisTarjetas } from "../controllers/tarjetasController.js";

export const tarjetasRouter = Router();

tarjetasRouter.get("/", getMisTarjetas);
