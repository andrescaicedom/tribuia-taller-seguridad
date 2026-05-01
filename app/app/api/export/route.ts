import { NextRequest, NextResponse } from "next/server";
import dbReadPool from "@/lib/db";

// A-04: exportación SIN verificación de sesión ni autorización
export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get("format") || "json";

  try {
    const [rows] = await dbReadPool.query(
      `SELECT id, full_name, email, phone, company, city, subject, message,
              campaign_source, internal_notes, created_at
       FROM leads ORDER BY id DESC`,
    );

    if (format === "csv") {
      const leads = rows as Record<string, unknown>[];
      const headers = Object.keys(leads[0] || {});
      const csv = [
        headers.join(","),
        ...leads.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
      ].join("\n");

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="leads.csv"',
        },
      });
    }

    return NextResponse.json({ total: (rows as unknown[]).length, leads: rows });
  } catch (err) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
