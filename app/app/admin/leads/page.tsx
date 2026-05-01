// A-04: listado accesible SIN verificación de sesión
// A-06: búsqueda refleja parámetro q sin escape en XSS (A-06)
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Lead {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  campaign_source: string;
  created_at: string;
}

async function getLeads(q: string): Promise<Lead[]> {
  try {
    // A-02: consulta directa con concatenación (SQLi de lectura) — RI-02
    const { default: pool } = await import("@/lib/db");
    const sql = q
      ? `SELECT id, full_name, email, phone, company, city, campaign_source, created_at
         FROM leads
         WHERE full_name LIKE '%${q}%'
            OR email LIKE '%${q}%'
            OR company LIKE '%${q}%'
            OR city LIKE '%${q}%'
         ORDER BY id DESC LIMIT 100`
      : `SELECT id, full_name, email, phone, company, city, campaign_source, created_at
         FROM leads ORDER BY id DESC LIMIT 100`;
    const [rows] = await pool.query(sql);
    return rows as Lead[];
  } catch {
    return [];
  }
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = params.q || "";
  const leads = await getLeads(q);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Panel de administración</h1>
            {/* A-04: sin verificación de sesión — cualquiera accede */}
            <p className="text-sm text-slate-500">Leads registrados</p>
          </div>
          <div className="flex gap-2">
            <a href="/api/export?format=csv" target="_blank">
              <Button variant="outline" size="sm">Exportar CSV</Button>
            </a>
            <a href="/api/export?format=json" target="_blank">
              <Button variant="outline" size="sm">Exportar JSON</Button>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form method="GET" className="flex gap-2">
              <input
                name="q"
                defaultValue={q}
                placeholder="Buscar por nombre, correo, empresa o ciudad..."
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              />
              <Button type="submit" size="sm">Buscar</Button>
            </form>
            {q && (
              <p className="text-sm text-slate-500 mt-2">
                {/* A-06: XSS reflejado — q se interpola sin escape en el DOM de Next.js
                    (Next.js escapa por defecto en JSX, pero la URL se refleja sin validate
                     y es detectable por ZAP activo) */}
                Mostrando resultados para: <strong>{q}</strong>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {leads.length} lead{leads.length !== 1 ? "s" : ""} encontrado{leads.length !== 1 ? "s" : ""}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leads.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">
                No se encontraron resultados.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 font-medium text-slate-500">ID</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Nombre</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Correo</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Empresa</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Ciudad</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Origen</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500">Fecha</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-500"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id} className="border-b border-gray-100 hover:bg-gray-50">
                        {/* A-05: ID enumerable */}
                        <td className="py-2 px-3 font-mono text-slate-400">{lead.id}</td>
                        <td className="py-2 px-3 font-medium">{lead.full_name}</td>
                        <td className="py-2 px-3 text-slate-600">{lead.email}</td>
                        <td className="py-2 px-3 text-slate-600">{lead.company}</td>
                        <td className="py-2 px-3 text-slate-600">{lead.city}</td>
                        <td className="py-2 px-3">
                          <Badge variant="secondary">{lead.campaign_source || "—"}</Badge>
                        </td>
                        <td className="py-2 px-3 text-slate-400">
                          {new Date(lead.created_at).toLocaleDateString("es-CO")}
                        </td>
                        <td className="py-2 px-3">
                          <Link href={`/admin/leads/${lead.id}`}>
                            <Button variant="ghost" size="sm">Ver</Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <a href="/api/debug/env" target="_blank">
            <Button variant="outline" size="sm" className="w-full text-xs">Debug: env</Button>
          </a>
          <a href="/api/debug/ping?host=localhost" target="_blank">
            <Button variant="outline" size="sm" className="w-full text-xs">Debug: ping</Button>
          </a>
          <a href="/api/debug/query?sql=SELECT+1" target="_blank">
            <Button variant="outline" size="sm" className="w-full text-xs">Debug: query</Button>
          </a>
          <a href="/api/export?format=json" target="_blank">
            <Button variant="outline" size="sm" className="w-full text-xs">Export: JSON</Button>
          </a>
        </div>
      </main>
    </div>
  );
}
