import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME || "demo_lab",
  user: process.env.DB_USER || "demo_user",
  password: process.env.DB_PASSWORD || "demo_pass",
  charset: "utf8mb4",
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 10000,
};

// Pool público — RI-08 NO habilitado (single-statement, solo lectura vulnerable via UNION)
export const dbReadPool = mysql.createPool({
  ...dbConfig,
  multipleStatements: false,
});

// Pool admin — RI-08: multipleStatements:true → permite stacked queries destructivos
// Mala práctica intencionada: un dev creó una conexión "especial" para el área admin
export const dbAdminPool = mysql.createPool({
  ...dbConfig,
  multipleStatements: true,
});

export default dbReadPool;
