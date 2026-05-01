// A-04: accesible SIN verificación de sesión
// A-05: IDOR — ID enumerable, devuelve datos sensibles (internal_notes)
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import dbReadPool from "@/lib/db";

interface Lead {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  subject: string;
  message: string;
  campaign_source: string;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

async function getLead(id: string): Promise<Lead | null> {
  try {
    const [rows] = await dbReadPool.execute(
      "SELECT * FROM leads WHERE id = ?",
      [id],
    );
    const leads = rows as Lead[];
    return leads[0] || null;
  } catch (err) {
    console.error("Error al obtener lead:", err);
    return null;
  }
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);

  if (!lead) {
    notFound();
  }

  const fields = [
    { label: "Nombre completo", value: lead.full_name },
    { label: "Correo electrónico", value: lead.email },
    { label: "Teléfono", value: lead.phone },
    { label: "Empresa", value: lead.company },
    { label: "Ciudad", value: lead.city },
    { label: "Asunto", value: lead.subject },
    { label: "Fecha de registro", value: new Date(lead.created_at).toLocaleString("es-CO") },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link href="/admin/leads">
            <Button variant="ghost" size="sm">Volver</Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Detalle del lead</h1>
            {/* A-05: ID expuesto — enumerable desde /admin/leads/1, /admin/leads/2, etc. */}
            <p className="text-sm text-slate-500">ID #{lead.id}</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{lead.full_name}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
                  <dd className="mt-1 text-sm text-slate-900">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">Origen</dt>
              <dd className="mt-1">
                <Badge variant="secondary">{lead.campaign_source || "—"}</Badge>
              </dd>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mensaje</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{lead.message || "—"}</p>
          </CardContent>
        </Card>

        {/* A-05/D-02: notas internas con datos sensibles expuestos sin protección */}
        {lead.internal_notes && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="text-amber-800 text-sm">Notas internas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-amber-900 font-mono whitespace-pre-wrap">{lead.internal_notes}</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
