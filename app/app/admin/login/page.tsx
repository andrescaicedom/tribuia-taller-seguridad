"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin/leads";

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    // A-15: sin token CSRF
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const body = await res.json();

    if (res.ok) {
      // A-14: open redirect — parámetro next sin validar
      router.push(next);
    } else {
      // A-10: mensaje distinto expone si el usuario existe o no
      setErrorMsg(body.error || "Error de autenticación");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        {/* A-03: credenciales por defecto visibles */}
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="admin@demo.local"
          defaultValue="admin@demo.local"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" name="password" type="password" required />
      </div>

      {status === "error" && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3">
          {/* A-10: mensaje revela si el usuario existe o la contraseña es incorrecta */}
          <p className="text-red-700 text-sm">{errorMsg}</p>
        </div>
      )}

      <Button type="submit" className="w-full" disabled={status === "loading"}>
        {status === "loading" ? "Verificando..." : "Ingresar"}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Lead Lab Demo</h1>
          <p className="text-slate-500 text-sm mt-1">Acceso al panel de administración</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Iniciar sesión</CardTitle>
            <CardDescription>Ingresa tus credenciales de administrador.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Suspense requerido por useSearchParams en App Router */}
            <Suspense fallback={<div className="h-40 animate-pulse bg-gray-100 rounded" />}>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-4">
          <a href="/" className="hover:text-slate-600">Volver al formulario público</a>
        </p>
      </div>
    </main>
  );
}
