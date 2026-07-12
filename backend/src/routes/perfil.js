import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getPerfil, updatePerfil } from "../controllers/perfilController.js";

export const perfilRouter = Router();

perfilRouter.use(authMiddleware);
perfilRouter.get("/", getPerfil);
perfilRouter.put("/", updatePerfil);
