import { Router } from "express";
import { login, loginAdmin } from "../controllers/authController.js";

export const authRouter = Router();

authRouter.post("/login", login);
authRouter.post("/login-admin", loginAdmin);
