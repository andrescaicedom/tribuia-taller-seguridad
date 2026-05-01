import { NextRequest, NextResponse } from "next/server";
import { dbAdminPool } from "@/lib/db";
import { getSession } from "@/lib/auth";

// A-16: SQL injection DESTRUCTIVO con stacked queries (multipleStatements:true)
// Requiere sesión válida — la única ruta admin que valida sesión
// Vector: ?q='; DROP TABLE leads;--
export async function GET(req: NextRequest) {
  // Esta ruta SÍ valida sesión (a diferencia del resto del área admin)
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q") || "";

  try {
    // RI-02/RI-08: concatenación + multipleStatements = vector de destrucción
    const sql = `SELECT id, full_name, email, company, city, internal_notes, created_at
                 FROM leads
                 WHERE full_name LIKE '%${q}%'
                    OR email LIKE '%${q}%'
                 LIMIT 50`;

    const [rows] = await dbAdminPool.query(sql);
    return NextResponse.json({ q, results: rows });
  } catch (err) {
    const error = err as Error;
    // RI-04: error SQL verboso — muestra qué tabla falla
    return NextResponse.json(
      { error: error.message, hint: "stacked queries enabled on this pool" },
      { status: 500 },
    );
  }
}
