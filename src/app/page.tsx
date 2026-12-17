"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import {
  BookMarked,
  RotateCcw,
  BookOpen,
  MessageSquare,
  LogIn,
  LogOut,
  User as UserIcon,
  Check,
} from "lucide-react";
import { LECCIONES, type EtapaId } from "@/data/lecciones";
import PizarraTexto from "@/components/PizarraTexto";
import ChatTutor, {
  getChatStorageKey,
  type ChatTutorHandle,
} from "@/components/ChatTutor";
import AuthModal from "@/components/AuthModal";
import { supabase } from "@/lib/supabase";
import {
  obtenerProgresoAlumno,
  guardarProgresoAlumno,
  type DiccionarioProgreso,
} from "@/lib/progreso";

type TabMobile = "texto" | "profesor";

export default function HomePage() {
  const [leccionId, setLeccionId] = useState<string>(LECCIONES[0].id);
  const [lineaSeleccionada, setLineaSeleccionada] = useState<number | null>(
    null
  );
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [tabMobile, setTabMobile] = useState<TabMobile>("texto");
  const [avisoCita, setAvisoCita] = useState<string | null>(null);

  const [usuario, setUsuario] = useState<User | null>(null);
  const [modalAuthAbierto, setModalAuthAbierto] = useState(false);
  const [progresoMap, setProgresoMap] = useState<DiccionarioProgreso>({});
  const [avisoGuardado, setAvisoGuardado] = useState(false);

  const chatRef = useRef<ChatTutorHandle>(null);

  // Escuchar sesión de Supabase y cargar progreso al iniciar
  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let activo = true;

    client.auth.getUser().then(({ data }) => {
      if (!activo) return;
      const user = data.user ?? null;
      setUsuario(user);
      if (user) {
        obtenerProgresoAlumno(user.id).then((prog) => {
          if (activo) setProgresoMap(prog);
        });
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!activo) return;
      const user = session?.user ?? null;
      setUsuario(user);
      if (user) {
        obtenerProgresoAlumno(user.id).then((prog) => {
          if (activo) setProgresoMap(prog);
        });
      } else {
        setProgresoMap({});
      }
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  const leccionActual =
    LECCIONES.find((l) => l.id === leccionId) ?? LECCIONES[0];
  const progresoActual = progresoMap[leccionActual.id];

  const handleCambiarLeccion = (nuevoId: string) => {
    setLeccionId(nuevoId);
    setLineaSeleccionada(null);
    setAvisoCita(null);
  };

  const handleReiniciarClase = () => {
    setLineaSeleccionada(null);
    setAvisoCita(null);
    try {
      localStorage.removeItem(getChatStorageKey(leccionActual.id));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    setResetSignal((prev) => prev + 1);
  };

  const handleCerrarSesion = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleSeleccionarLinea = useCallback(
    (numeroLinea: number, texto: string) => {
      setLineaSeleccionada(numeroLinea);
      chatRef.current?.insertarCita(texto);
      setAvisoCita(`Verso/línea ${numeroLinea} citado en el chat`);
      window.setTimeout(() => {
        setAvisoCita((current) =>
          current === `Verso/línea ${numeroLinea} citado en el chat`
            ? null
            : current
        );
      }, 2200);
    },
    []
  );

  const handleAvanzarEtapa = useCallback(
    async (nuevaEtapa: EtapaId, aprobada: boolean) => {
      if (!usuario) return;

      const yaAprobada = progresoMap[leccionActual.id]?.aprobada ?? false;
      const aprobadaFinal = yaAprobada || aprobada;

      setProgresoMap((prev) => ({
        ...prev,
        [leccionActual.id]: {
          leccion_id: leccionActual.id,
          etapa_actual: nuevaEtapa,
          aprobada: aprobadaFinal,
        },
      }));

      const res = await guardarProgresoAlumno(
        usuario.id,
        leccionActual.id,
        nuevaEtapa,
        aprobadaFinal
      );

      if (res.ok) {
        setAvisoGuardado(true);
        window.setTimeout(() => {
          setAvisoGuardado(false);
        }, 2500);
      }
    },
    [usuario, leccionActual.id, progresoMap]
  );

  return (
    <div className="min-h-screen flex flex-col bg-stone-100">
      {/* Header compacto (64px) */}
      <header className="h-16 shrink-0 border-b border-stone-200 bg-white px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300/80 flex items-center justify-center text-amber-900 shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight truncate">
              ProfeLit 4.º
            </h1>
            <p className="hidden md:block text-[11px] text-stone-500 leading-none">
              Tutor de Literatura · 4.º año de liceo (Uruguay)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* Selector de lecciones con indicador de aprobada */}
          <div className="flex items-center gap-1.5 min-w-0">
            <label htmlFor="selector-leccion" className="sr-only">
              Seleccionar lección
            </label>
            <select
              id="selector-leccion"
              value={leccionActual.id}
              onChange={(e) => handleCambiarLeccion(e.target.value)}
              className="max-w-[140px] sm:max-w-[230px] rounded-lg border border-stone-300 bg-stone-50 px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm font-medium text-stone-800 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 truncate cursor-pointer"
            >
              {LECCIONES.map((leccion) => {
                const aprobada = progresoMap[leccion.id]?.aprobada;
                return (
                  <option key={leccion.id} value={leccion.id}>
                    {aprobada ? `✓ ${leccion.titulo}` : leccion.titulo}
                  </option>
                );
              })}
            </select>

            {progresoActual?.aprobada && (
              <span
                title="Lección completada"
                className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0"
              >
                <Check className="w-3 h-3" />
                Aprobada
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleReiniciarClase}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2 sm:px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors shrink-0 cursor-pointer"
            title="Reiniciar clase actual"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Reiniciar clase</span>
          </button>

          {/* Estado de autenticación */}
          {usuario ? (
            <div className="flex items-center gap-1.5 pl-1 sm:border-l sm:border-stone-200 sm:pl-2.5 shrink-0">
              <span
                title={usuario.email ?? "Alumno conectado"}
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 max-w-[140px] truncate"
              >
                <UserIcon className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="truncate">{usuario.email}</span>
              </span>
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-stone-50 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setModalAuthAbierto(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 transition-colors shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Iniciar sesión</span>
            </button>
          )}
        </div>
      </header>

      {/* Pestañas superiores en mobile */}
      <div className="lg:hidden shrink-0 grid grid-cols-2 border-b border-stone-200 bg-white">
        <button
          type="button"
          onClick={() => setTabMobile("texto")}
          className={`flex items-center justify-center gap-2 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            tabMobile === "texto"
              ? "border-amber-600 text-amber-900 bg-amber-50/40"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Texto</span>
        </button>
        <button
          type="button"
          onClick={() => setTabMobile("profesor")}
          className={`flex items-center justify-center gap-2 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            tabMobile === "profesor"
              ? "border-amber-600 text-amber-900 bg-amber-50/40"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Profesor</span>
        </button>
      </div>

      {/* Aviso discreto de progreso guardado */}
      {avisoGuardado && (
        <div className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-emerald-900 text-emerald-50 px-3.5 py-1.5 text-xs font-medium shadow-lg pointer-events-none">
          <Check className="w-3.5 h-3.5 text-emerald-300" />
          <span>Progreso guardado</span>
        </div>
      )}

      {/* Aviso breve al citar en mobile */}
      {avisoCita && (
        <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 rounded-full bg-stone-900 text-white px-4 py-1.5 text-xs font-medium shadow-lg pointer-events-none">
          {avisoCita}
        </div>
      )}

      {/* Split-Screen Desktop (7 cols texto / 5 cols chat) con altura fija y scroll independiente */}
      <main className="grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-105px)] lg:h-[calc(100vh-64px)] overflow-hidden">
        <section
          aria-label="Pizarra literaria"
          className={`lg:col-span-7 h-full overflow-hidden border-r border-stone-200 ${
            tabMobile === "texto" ? "block" : "hidden lg:block"
          }`}
        >
          <PizarraTexto
            key={leccionActual.id}
            leccion={leccionActual}
            lineaSeleccionada={lineaSeleccionada}
            onSeleccionarLinea={handleSeleccionarLinea}
          />
        </section>

        <section
          aria-label="Chat con el profesor"
          className={`lg:col-span-5 h-full overflow-hidden ${
            tabMobile === "profesor" ? "block" : "hidden lg:block"
          }`}
        >
          <ChatTutor
            key={`${leccionActual.id}-${resetSignal}`}
            ref={chatRef}
            leccion={leccionActual}
            etapaInicialSupabase={progresoActual?.etapa_actual}
            onAvanzarEtapa={handleAvanzarEtapa}
          />
        </section>
      </main>

      {/* Modal de acceso */}
      <AuthModal
        isOpen={modalAuthAbierto}
        onClose={() => setModalAuthAbierto(false)}
      />
    </div>
  );
}
