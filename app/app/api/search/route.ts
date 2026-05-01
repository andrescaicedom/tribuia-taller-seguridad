import { NextRequest, NextResponse } from "next/server";
import dbReadPool from "@/lib/db";

// A-02: SQL injection de LECTURA (UNION / error-based)
// Pool con multipleStatements:false → no permite stacked queries destructivos
// Vulnerable a: ' UNION SELECT email,password_hash,3,4,5,6,7,8,9,10 FROM admin_users--
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";

  try {
    // RI-02: concatenación directa de parámetro sin parametrización
    const sql = `SELECT id, full_name, email, company, city, campaign_source, created_at
                 FROM leads
                 WHERE full_name LIKE '%${q}%'
                    OR email LIKE '%${q}%'
                    OR company LIKE '%${q}%'
                    OR city LIKE '%${q}%'
                 LIMIT 100`;

    const [rows] = await dbReadPool.query(sql);
    return NextResponse.json({ q, results: rows });
  } catch (err) {
    // RI-04: error SQL verboso expuesto
    const error = err as Error;
    return NextResponse.json(
      { error: error.message, query: `...WHERE ... LIKE '%${q}%'...` },
      { status: 500 },
    );
  }
}
