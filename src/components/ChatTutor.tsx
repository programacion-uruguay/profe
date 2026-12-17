"use client";

import React, { useState, useEffect, useRef, useImperativeHandle } from "react";
import {
  Send,
  Lightbulb,
  GraduationCap,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { ETAPAS, type EtapaId, type Leccion } from "@/data/lecciones";

export interface MensajeChat {
  id: string;
  rol: "profesor" | "alumno";
  contenido: string;
  esPista?: boolean;
  nivelPista?: 1 | 2 | 3;
}

export interface ChatTutorHandle {
  insertarCita: (texto: string) => void;
}

interface EstadoGuardado {
  mensajes: MensajeChat[];
  etapaActual: EtapaId;
  pistasPorEtapa: Record<EtapaId, number>;
  turnosUsados: number;
}

interface ChatTutorProps {
  leccion: Leccion;
  etapaInicialSupabase?: EtapaId;
  onAvanzarEtapa?: (nuevaEtapa: EtapaId, aprobada: boolean) => void;
  ref?: React.Ref<ChatTutorHandle>;
}

const MAX_CHARS = 600;
const MAX_TURNOS = 20;
const MAX_PISTAS_POR_ETAPA = 3;

export function getChatStorageKey(leccionId: string) {
  return `profelit4_estado_${leccionId}`;
}

function crearEstadoInicial(leccion: Leccion): EstadoGuardado {
  return {
    mensajes: [
      {
        id: `init-${leccion.id}`,
        rol: "profesor",
        contenido: leccion.mensajeInicial,
      },
    ],
    etapaActual: 1,
    pistasPorEtapa: { 1: 0, 2: 0, 3: 0, 4: 0 },
    turnosUsados: 0,
  };
}

/**
 * Renderiza texto con soporte para **negritas**, *cursivas* y citas entre comillas ("..." o «...»).
 */
function FormatearMensaje({ texto }: { texto: string }) {
  const lineas = texto.split("\n");

  const renderSegmentos = (linea: string) => {
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|"[^"]+"|«[^»]+»)/g;
    const partes = linea.split(regex);

    return partes.map((parte, idx) => {
      if (parte.startsWith("**") && parte.endsWith("**") && parte.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-stone-900">
            {parte.slice(2, -2)}
          </strong>
        );
      }
      if (parte.startsWith("*") && parte.endsWith("*") && parte.length > 2) {
        return (
          <em key={idx} className="italic">
            {parte.slice(1, -1)}
          </em>
        );
      }
      if (
        (parte.startsWith('"') && parte.endsWith('"') && parte.length > 2) ||
        (parte.startsWith("«") && parte.endsWith("»") && parte.length > 2)
      ) {
        return (
          <span
            key={idx}
            className="inline-block bg-amber-50 border border-amber-200/80 text-amber-950 font-serif italic px-1.5 py-0.5 rounded mx-0.5"
          >
            {parte}
          </span>
        );
      }
      return <React.Fragment key={idx}>{parte}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1.5 leading-relaxed">
      {lineas.map((linea, i) => (
        <p key={i} className={linea.trim() === "" ? "h-1.5" : ""}>
          {renderSegmentos(linea)}
        </p>
      ))}
    </div>
  );
}

export default function ChatTutor({
  leccion,
  etapaInicialSupabase,
  onAvanzarEtapa,
  ref,
}: ChatTutorProps) {
  const [estado, setEstado] = useState<EstadoGuardado>(() =>
    crearEstadoInicial(leccion)
  );
  const [hidratado, setHidratado] = useState(false);
  const [input, setInput] = useState("");
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modoDemo, setModoDemo] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    insertarCita(texto: string) {
      const citaFormateada = `"${texto}"`;
      setInput((prev) => {
        const trimmed = prev.trimEnd();
        const siguiente = trimmed
          ? `${trimmed} ${citaFormateada} `
          : `${citaFormateada} `;
        return siguiente.slice(0, MAX_CHARS);
      });
      textareaRef.current?.focus();
    },
  }));

  // Hidratar estado desde localStorage después del montaje inicial
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(getChatStorageKey(leccion.id));
        if (raw) {
          const parsed = JSON.parse(raw) as EstadoGuardado;
          if (
            parsed &&
            Array.isArray(parsed.mensajes) &&
            parsed.mensajes.length > 0 &&
            parsed.etapaActual >= 1 &&
            parsed.etapaActual <= 4
          ) {
            setEstado({
              ...parsed,
              etapaActual:
                etapaInicialSupabase && etapaInicialSupabase > parsed.etapaActual
                  ? etapaInicialSupabase
                  : parsed.etapaActual,
            });
            setHidratado(true);
            return;
          }
        }
      } catch {
        // Ignorar errores de parseo
      }
      if (etapaInicialSupabase && etapaInicialSupabase > 1) {
        setEstado((prev) => ({
          ...prev,
          etapaActual: etapaInicialSupabase,
        }));
      }
      setHidratado(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [leccion.id, etapaInicialSupabase]);

  // Guardar en localStorage cada vez que cambia el estado (tras hidratar)
  useEffect(() => {
    if (!hidratado) return;
    try {
      localStorage.setItem(getChatStorageKey(leccion.id), JSON.stringify(estado));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [estado, hidratado, leccion.id]);

  // Auto-scroll al último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [estado.mensajes, cargando]);

  const pistasUsadasEtapa = estado.pistasPorEtapa[estado.etapaActual] ?? 0;
  const pistasDisponibles = MAX_PISTAS_POR_ETAPA - pistasUsadasEtapa;
  const sesionAgotada = estado.turnosUsados >= MAX_TURNOS;

  const enviarAlTutor = async (opciones: {
    textoAlumno?: string;
    nivelPista?: 1 | 2 | 3;
  }) => {
    if (cargando || sesionAgotada) return;
    setErrorMsg(null);

    const esPista = Boolean(opciones.nivelPista);
    const contenidoUsuario = esPista
      ? `Pido una pista (Nivel ${opciones.nivelPista}) para la etapa actual.`
      : (opciones.textoAlumno ?? "").trim();

    if (!esPista && !contenidoUsuario) return;
    if (contenidoUsuario.length > MAX_CHARS) {
      setErrorMsg(`El mensaje supera el máximo de ${MAX_CHARS} caracteres.`);
      return;
    }

    const nuevoMensajeAlumno: MensajeChat = {
      id: `user-${Date.now()}`,
      rol: "alumno",
      contenido: contenidoUsuario,
      esPista,
      nivelPista: opciones.nivelPista,
    };

    const mensajesPrevios = estado.mensajes;
    const historialActualizado = [...mensajesPrevios, nuevoMensajeAlumno];

    setEstado((prev) => ({
      ...prev,
      mensajes: historialActualizado,
      pistasPorEtapa: esPista
        ? {
            ...prev.pistasPorEtapa,
            [prev.etapaActual]: Math.min(
              MAX_PISTAS_POR_ETAPA,
              (prev.pistasPorEtapa[prev.etapaActual] ?? 0) + 1
            ),
          }
        : prev.pistasPorEtapa,
      turnosUsados: prev.turnosUsados + 1,
    }));

    if (!esPista) {
      setInput("");
    }
    setCargando(true);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leccionId: leccion.id,
          etapaActual: estado.etapaActual,
          nivelPista: opciones.nivelPista ?? null,
          turnosUsados: estado.turnosUsados + 1,
          historial: historialActualizado.slice(-8).map((m) => ({
            rol: m.rol,
            contenido: m.contenido,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo conectar con el profesor.");
      }

      if (data.modoDemo) {
        setModoDemo(true);
      }

      const nuevaEtapa: EtapaId =
        data.siguienteEtapa &&
        [1, 2, 3, 4].includes(data.siguienteEtapa) &&
        data.siguienteEtapa >= estado.etapaActual
          ? (data.siguienteEtapa as EtapaId)
          : estado.etapaActual;

      const mensajeProfesor: MensajeChat = {
        id: `prof-${Date.now()}`,
        rol: "profesor",
        contenido: data.respuesta,
        esPista,
        nivelPista: opciones.nivelPista,
      };

      setEstado((prev) => ({
        ...prev,
        mensajes: [...prev.mensajes, mensajeProfesor],
        etapaActual: nuevaEtapa,
      }));

      if (nuevaEtapa > estado.etapaActual || nuevaEtapa === 4) {
        onAvanzarEtapa?.(nuevaEtapa, nuevaEtapa === 4);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar al tutor."
      );
    } finally {
      setCargando(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || cargando || sesionAgotada) return;
    enviarAlTutor({ textoAlumno: input });
  };

  const handlePedirPista = () => {
    if (pistasDisponibles <= 0 || cargando || sesionAgotada) return;
    const siguienteNivel = (pistasUsadasEtapa + 1) as 1 | 2 | 3;
    enviarAlTutor({ nivelPista: siguienteNivel });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white font-sans">
      {/* Barra de progreso superior (4 etapas) */}
      <div className="shrink-0 border-b border-stone-200 bg-stone-50/90 px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Recorrido de análisis
          </span>
          <div className="flex items-center gap-2">
            {modoDemo && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                Modo Demo
              </span>
            )}
            <span
              className={`text-[11px] font-medium tabular-nums ${
                estado.turnosUsados >= 16 ? "text-amber-700" : "text-stone-500"
              }`}
            >
              Turnos: {estado.turnosUsados}/{MAX_TURNOS}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {ETAPAS.map((etapa) => {
            const completada = etapa.id < estado.etapaActual;
            const activa = etapa.id === estado.etapaActual;

            return (
              <div
                key={etapa.id}
                title={etapa.descripcion}
                className={`flex flex-col gap-1 rounded-md px-2 py-1.5 border text-left transition-colors ${
                  activa
                    ? "bg-amber-50 border-amber-400 text-amber-950"
                    : completada
                      ? "bg-emerald-50/80 border-emerald-300 text-emerald-900"
                      : "bg-white border-stone-200 text-stone-400"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold">{etapa.id}.</span>
                  {completada && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </div>
                <span className="text-[11px] font-medium leading-tight truncate">
                  {etapa.nombre}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Área de mensajes */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-stone-50/30">
        {estado.mensajes.map((msg) => {
          const esProfesor = msg.rol === "profesor";

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                esProfesor ? "justify-start" : "justify-end"
              }`}
            >
              {esProfesor && (
                <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0 mt-0.5 text-amber-900">
                  <GraduationCap className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                  esProfesor
                    ? "bg-white border border-stone-200 text-stone-800 rounded-tl-sm"
                    : "bg-stone-800 text-stone-50 rounded-tr-sm"
                }`}
              >
                {msg.esPista && esProfesor && (
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 mb-1.5">
                    <Lightbulb className="w-3 h-3" />
                    Pista Nivel {msg.nivelPista}
                  </div>
                )}

                {esProfesor ? (
                  <FormatearMensaje texto={msg.contenido} />
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {msg.contenido}
                  </p>
                )}
              </div>

              {!esProfesor && (
                <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center shrink-0 mt-0.5 text-stone-700">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {cargando && (
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0 text-amber-900">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm text-stone-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
              <span>El profesor está pensando...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {sesionAgotada && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
            Alcanzaste el límite de {MAX_TURNOS} turnos para esta sesión. Hacé
            clic en <strong>Reiniciar clase</strong> arriba si querés comenzar
            un nuevo análisis.
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Controles inferiores */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-stone-200 bg-white p-3 sm:p-4 space-y-2.5"
      >
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
            onKeyDown={handleKeyDown}
            disabled={cargando || sesionAgotada}
            rows={3}
            placeholder={
              sesionAgotada
                ? "Sesión finalizada. Reiniciá la clase para continuar."
                : 'Escribí tu análisis acá... (Hacé clic en una línea del texto para citarla "entre comillas")'
            }
            className="w-full resize-none rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60"
          />
          <div className="flex items-center justify-between mt-1.5 px-0.5">
            <span
              className={`text-[11px] tabular-nums ${
                input.length >= MAX_CHARS
                  ? "text-red-600 font-semibold"
                  : input.length >= MAX_CHARS - 80
                    ? "text-amber-700"
                    : "text-stone-400"
              }`}
            >
              {input.length}/{MAX_CHARS} caracteres · Enter para enviar
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePedirPista}
            disabled={cargando || pistasDisponibles <= 0 || sesionAgotada}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
            <span>
              Pedir pista{" "}
              {pistasDisponibles > 0
                ? `(Nivel ${pistasUsadasEtapa + 1} · ${pistasDisponibles} disp.)`
                : "(3/3 usadas)"}
            </span>
          </button>

          <button
            type="submit"
            disabled={cargando || !input.trim() || sesionAgotada}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Enviar</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
