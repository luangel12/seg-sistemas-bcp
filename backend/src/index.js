import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { perfilRouter } from "./routes/perfil.js";
import { cuentasRouter } from "./routes/cuentas.js";
import { tarjetasRouter } from "./routes/tarjetas.js";
import { transferenciasRouter } from "./routes/transferencias.js";
import { movimientosRouter } from "./routes/movimientos.js";
import { adminRouter } from "./routes/admin.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: "disconnected", message: err.message });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/perfil", perfilRouter);
app.use("/api/cuentas", cuentasRouter);
app.use("/api/tarjetas", tarjetasRouter);
app.use("/api/transferencias", transferenciasRouter);
app.use("/api/movimientos", movimientosRouter);
app.use("/api/admin", adminRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
