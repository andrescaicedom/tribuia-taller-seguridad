"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function HomePage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      setStatus("success");
      form.reset();
    } else {
      const body = await res.json();
      // RI-04: error verboso (mensaje de BD expuesto)
      setErrorMsg(body.error || "Error desconocido");
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Lead Lab Demo</h1>
          <p className="text-slate-500 mt-2">Registro de interesados · TribuIA Colombia</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Únete a nuestra comunidad</CardTitle>
            <CardDescription>Completa el formulario y nos ponemos en contacto contigo.</CardDescription>
          </CardHeader>
          <CardContent>
            {status === "success" ? (
              <div className="rounded-lg bg-green-50 border border-green-200 p-6 text-center">
                <p className="text-green-800 font-semibold text-lg">¡Registro exitoso!</p>
                <p className="text-green-600 mt-1">Gracias por tu interés. Te contactaremos pronto.</p>
                <Button variant="outline" className="mt-4" onClick={() => setStatus("idle")}>
                  Registrar otro
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Nombre completo</Label>
                    <Input id="full_name" name="full_name" placeholder="Juan Demo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Correo electrónico</Label>
                    <Input id="email" name="email" type="email" placeholder="juan@empresa.local" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input id="phone" name="phone" placeholder="+57 300 000 0001" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Empresa</Label>
                    <Input id="company" name="company" placeholder="Empresa Ficticia S.A.S." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Ciudad</Label>
                    <Input id="city" name="city" placeholder="Bogotá" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="campaign_source">Origen / Campaña</Label>
                    <Input id="campaign_source" name="campaign_source" placeholder="TribuIA" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Asunto</Label>
                  <Input id="subject" name="subject" placeholder="Interesado en el laboratorio" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Mensaje</Label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder="Cuéntanos en qué te podemos ayudar..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                {status === "error" && (
                  <div className="rounded-md bg-red-50 border border-red-200 p-3">
                    {/* RI-04: error verboso con detalles internos */}
                    <p className="text-red-700 text-sm font-mono">{errorMsg}</p>
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={status === "loading"}>
                  {status === "loading" ? "Enviando..." : "Registrarme"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-6">
          <a href="/admin/login" className="hover:text-slate-600">Acceso admin</a>
        </p>
      </div>
    </main>
  );
}
