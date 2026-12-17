"use client";

import React, { useState } from "react";
import { X, BookMarked, Mail, Lock, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModoAuth = "login" | "registro";

function traducirErrorSupabase(mensaje: string): string {
  const lower = mensaje.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos. Verificá tus datos e intentá de nuevo.";
  }
  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user_already_exists")
  ) {
    return "Ya existe una cuenta registrada con ese correo electrónico.";
  }
  if (lower.includes("password") && lower.includes("6")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (lower.includes("valid email") || lower.includes("invalid email")) {
    return "Ingresá un correo electrónico válido.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Demasiados intentos seguidos. Esperá un momento antes de volver a probar.";
  }
  return "No pudimos completar la operación. Revisá tus datos e intentá nuevamente.";
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [modo, setModo] = useState<ModoAuth>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const cambiarModo = (nuevoModo: ModoAuth) => {
    setModo(nuevoModo);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const correoLimpio = email.trim();
    if (!correoLimpio) {
      setErrorMsg("Ingresá tu correo electrónico.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (!supabase) {
      setErrorMsg(
        "El inicio de sesión con Supabase no está configurado en este entorno. Podés seguir usando la clase en modo local."
      );
      return;
    }

    setCargando(true);

    try {
      if (modo === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: correoLimpio,
          password,
        });

        if (error) {
          setErrorMsg(traducirErrorSupabase(error.message));
          return;
        }

        onClose();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: correoLimpio,
          password,
        });

        if (error) {
          setErrorMsg(traducirErrorSupabase(error.message));
          return;
        }

        // En Supabase, si el correo ya existe y la confirmación está activa,
        // a veces devuelve identities vacío sin error explícito.
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setErrorMsg("Ya existe una cuenta registrada con ese correo electrónico.");
          return;
        }

        if (data.session) {
          onClose();
        } else {
          setInfoMsg(
            "¡Cuenta creada! Revisá tu correo para confirmar tu cuenta y luego iniciá sesión."
          );
        }
      }
    } catch {
      setErrorMsg("Ocurrió un error de conexión. Intentá de nuevo.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300/80 flex items-center justify-center text-amber-900">
              <BookMarked className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="auth-modal-title"
                className="text-base font-bold text-stone-900"
              >
                {modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
              </h2>
              <p className="text-[11px] text-stone-500">
                Guardá tu progreso en ProfeLit 4.º
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selector de modo */}
        <div className="grid grid-cols-2 border-b border-stone-200 bg-stone-50/70 text-xs font-semibold">
          <button
            type="button"
            onClick={() => cambiarModo("login")}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              modo === "login"
                ? "border-amber-600 text-amber-950 bg-white"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => cambiarModo("registro")}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              modo === "registro"
                ? "border-amber-600 text-amber-950 bg-white"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-stone-700"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alumno@liceo.edu.uy"
                className="w-full rounded-xl border border-stone-300 bg-stone-50/50 pl-9 pr-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-stone-700"
            >
              Contraseña{" "}
              <span className="font-normal text-stone-400">(mínimo 6 caracteres)</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type="password"
                autoComplete={
                  modo === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-stone-300 bg-stone-50/50 pl-9 pr-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <div className="pt-1 space-y-2">
            <button
              type="submit"
              disabled={cargando}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {cargando && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {modo === "login" ? "Entrar a mi clase" : "Crear cuenta"}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl px-4 py-2 text-xs font-medium text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Seguir sin iniciar sesión (guardar en este dispositivo)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
