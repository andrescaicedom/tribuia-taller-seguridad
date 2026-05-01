import { NextRequest, NextResponse } from "next/server";
import { dbAdminPool } from "@/lib/db";

// A-08: permite SQL arbitrario por POST sin autenticación
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sql } = body || {};

  if (!sql) {
    return NextResponse.json({ error: "Se requiere el parámetro sql" }, { status: 400 });
  }

  try {
    const [result] = await dbAdminPool.query(sql);
    return NextResponse.json({ sql, result });
  } catch (err) {
    const error = err as Error;
    return NextResponse.json({ error: error.message, sql }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const sql = req.nextUrl.searchParams.get("sql") || "";
  if (!sql) {
    return NextResponse.json({ usage: "POST /api/debug/query con body {sql: '...'} o GET ?sql=..." });
  }

  try {
    const [result] = await dbAdminPool.query(sql);
    return NextResponse.json({ sql, result });
  } catch (err) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
