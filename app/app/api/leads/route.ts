import { NextRequest, NextResponse } from "next/server";
import dbReadPool from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // RI-01: validación superficial — no se valida formato, longitud ni tipo
    const { full_name, email, phone, company, city, subject, message, campaign_source } = body;

    if (!full_name || !email) {
      return NextResponse.json({ error: "Nombre y correo son requeridos" }, { status: 400 });
    }

    const [result] = await dbReadPool.execute(
      `INSERT INTO leads (full_name, email, phone, company, city, subject, message, campaign_source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [full_name, email, phone || null, company || null, city || null, subject || null, message || null, campaign_source || null],
    );

    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId });
  } catch (err) {
    // RI-04: error verboso expuesto al cliente (stacktrace y mensaje de BD)
    const error = err as Error;
    console.error("Error en /api/leads:", error);
    return NextResponse.json(
      { error: error.message, stack: error.stack, details: String(err) },
      { status: 500 },
    );
  }
}
