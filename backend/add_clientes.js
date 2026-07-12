import bcrypt from "bcryptjs";
import { pool } from "./src/db.js";

const NOMBRES = [
  ["Sofia Alejandra", "Guerrero Nunez"],
  ["Miguel Angel", "Flores Ortiz"],
  ["Carmen Rosa", "Vargas Medina"],
  ["Ricardo Jose", "Espinoza Silva"],
  ["Patricia Isabel", "Aguilar Bravo"],
  ["Fernando Javier", "Campos Herrera"],
  ["Gabriela Sofia", "Reyes Delgado"],
  ["Alberto Enrique", "Nunez Paredes"],
  ["Veronica Lucia", "Chavez Roman"],
  ["Eduardo Manuel", "Ibarra Cordova"],
  ["Claudia Marcela", "Vega Palacios"],
  ["Raul Sebastian", "Cordova Luna"],
  ["Monica Alexandra", "Paredes Zuniga"],
  ["Hector Daniel", "Morales Quiroz"],
  ["Silvia Beatriz", "Zavala Montero"],
];

async function addClientes() {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  const insertedIds = [];

  for (let i = 0; i < NOMBRES.length; i++) {
    const [nombres, apellidos] = NOMBRES[i];
    const dni = String(73000000 + i);
    const email = `cliente${i + 1}@example.com`;
    const username = `cliente${i + 1}`;

    const result = await pool.query(
      `INSERT INTO users (nombres, apellidos, dni, telefono, email, direccion, username, password_hash, tipo_usuario)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'CLIENTE')
       ON CONFLICT (email) DO UPDATE SET nombres = EXCLUDED.nombres
       RETURNING id_usuario`,
      [nombres, apellidos, dni, `9${String(81000000 + i)}`, email, `Jr. Los Alamos ${200 + i}, Lima`, username, passwordHash]
    );
    insertedIds.push(result.rows[0].id_usuario);
  }

  console.log(`Clientes insertados: ${insertedIds.length}`, insertedIds);
  console.log("Password para todos: Password123!");
}

addClientes()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });
