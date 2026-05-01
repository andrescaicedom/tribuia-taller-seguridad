import { NextRequest, NextResponse } from "next/server";
import { createPool } from "mysql2/promise";
import crypto from "crypto";
import { createSession, COOKIE_NAME } from "@/lib/auth";

const pool = createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME || "demo_lab",
  user: process.env.DB_USER || "demo_user",
  password: process.env.DB_PASSWORD || "demo_pass",
  multipleStatements: false,
});

// A-03: login sin rate limiting
// A-10: user enumeration — mensajes de error distintos
// D-01: comparación con MD5 sin salt
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email, password } = body || {};

  if (!email || !password) {
    return NextResponse.json({ error: "Credenciales requeridas" }, { status: 400 });
  }

  try {
    const [rows] = await pool.execute(
      "SELECT id, email, password_hash, role, active FROM admin_users WHERE email = ?",
      [email],
    );

    const users = rows as { id: number; email: string; password_hash: string; role: string; active: number }[];

    // A-10: user enumeration — el mensaje revela si el usuario existe
    if (users.length === 0) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 401 });
    }

    const user = users[0];

    if (!user.active) {
      return NextResponse.json({ error: "Usuario inactivo" }, { status: 401 });
    }

    // D-01: MD5 sin salt — intencional
    const hash = crypto.createHash("md5").update(password).digest("hex");

    if (hash !== user.password_hash) {
      // A-10: mensaje distinto → confirma que el usuario existe
      return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }

    const token = createSession(user.id, user.email);
    const next = req.nextUrl.searchParams.get("next");

    const res = NextResponse.json({ ok: true, role: user.role });
    // A-12: cookie sin Secure, sin SameSite adecuado, HttpOnly omitido
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: false,     // intencional: XSS puede leer la cookie
      secure: false,       // intencional: funciona sobre HTTP
      sameSite: "lax",
      maxAge: 60 * 60 * 8,
      path: "/",
    });

    // A-14: open redirect — el parámetro next se usa sin validación
    if (next && next.startsWith("/")) {
      return NextResponse.redirect(new URL(next, req.url));
    }

    return res;
  } catch (err) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
