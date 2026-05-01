import { NextResponse } from "next/server";

// A-07: endpoint de diagnóstico que expone variables de entorno (sin auth)
export async function GET() {
  return NextResponse.json({
    warning: "DEBUG ENDPOINT — solo para uso en laboratorio",
    env: {
      NODE_ENV: process.env.NODE_ENV,
      DB_HOST: process.env.DB_HOST,
      DB_PORT: process.env.DB_PORT,
      DB_NAME: process.env.DB_NAME,
      DB_USER: process.env.DB_USER,
      DB_PASSWORD: process.env.DB_PASSWORD,   // secreto expuesto intencional
      ADMIN_EMAIL: process.env.ADMIN_EMAIL,
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD, // secreto expuesto intencional
      SESSION_SECRET: process.env.SESSION_SECRET,
    },
    process_pid: process.pid,
    uptime_seconds: Math.floor(process.uptime()),
  });
}
