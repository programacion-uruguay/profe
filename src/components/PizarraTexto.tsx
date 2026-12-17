"use client";

import React, { useState, useEffect, useRef } from "react";
import { BookOpen, Sparkles, Quote } from "lucide-react";
import type { GlosarioItem, Leccion } from "@/data/lecciones";

interface PizarraTextoProps {
  leccion: Leccion;
  lineaSeleccionada: number | null;
  onSeleccionarLinea: (numeroLinea: number, texto: string) => void;
}

interface ActiveTooltip {
  palabra: string;
  definicion: string;
  lineaIndex: number;
}

export default function PizarraTexto({
  leccion,
  lineaSeleccionada,
  onSeleccionarLinea,
}: PizarraTextoProps) {
  const [tooltipActivo, setTooltipActivo] = useState<ActiveTooltip | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setTooltipActivo(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setTooltipActivo(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const renderLineaConGlosario = (texto: string, lineaIndex: number) => {
    if (leccion.glosario.length === 0) {
      return texto;
    }

    const glossaryMap = new Map<string, GlosarioItem>();
    for (const item of leccion.glosario) {
      glossaryMap.set(item.palabra.toLowerCase(), item);
    }

    const escapedWords = leccion.glosario
      .map((g) => g.palabra.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .sort((a, b) => b.length - a.length);

    const regex = new RegExp(`(?<![\\p{L}])(${escapedWords.join("|")})(?![\\p{L}])`, "giu");
    const parts = texto.split(regex);

    return parts.map((part, idx) => {
      const match = glossaryMap.get(part.toLowerCase());
      if (!match) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }

      const isOpen =
        tooltipActivo?.lineaIndex === lineaIndex &&
        tooltipActivo?.palabra.toLowerCase() === match.palabra.toLowerCase();

      return (
        <span
          key={idx}
          className="relative inline-block"
          onMouseEnter={() =>
            setTooltipActivo({
              palabra: match.palabra,
              definicion: match.definicion,
              lineaIndex,
            })
          }
          onMouseLeave={() =>
            setTooltipActivo((prev) =>
              prev?.lineaIndex === lineaIndex &&
              prev?.palabra.toLowerCase() === match.palabra.toLowerCase()
                ? null
                : prev
            )
          }
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTooltipActivo((prev) =>
                prev?.lineaIndex === lineaIndex &&
                prev?.palabra.toLowerCase() === match.palabra.toLowerCase()
                  ? null
                  : {
                      palabra: match.palabra,
                      definicion: match.definicion,
                      lineaIndex,
                    }
              );
            }}
            className="cursor-help underline decoration-dotted decoration-amber-700/80 decoration-2 underline-offset-4 hover:bg-amber-200/50 rounded px-0.5 transition-colors focus:outline-none focus:ring-1 focus:ring-amber-500"
            aria-label={`Definición de ${part}: ${match.definicion}`}
          >
            {part}
          </button>
          {isOpen && (
            <span
              role="tooltip"
              onClick={(e) => e.stopPropagation()}
              className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-30 w-64 sm:w-72 rounded-lg bg-stone-900 text-stone-50 p-3 text-xs font-sans leading-relaxed shadow-xl border border-stone-700 pointer-events-auto"
            >
              <span className="block font-semibold text-amber-300 mb-1 capitalize">
                {match.palabra}
              </span>
              <span className="block text-stone-100">{match.definicion}</span>
              <span className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-[6px] border-x-transparent border-t-[6px] border-t-stone-900" />
            </span>
          )}
        </span>
      );
    });
  };

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto bg-[#FAF9F6] text-stone-800 px-5 py-6 sm:px-8 sm:py-8"
    >
      <div className="max-w-2xl mx-auto">
        {/* Encabezado literario */}
        <div className="border-b border-stone-300/80 pb-5 mb-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-amber-100 text-amber-900 border border-amber-200/80">
              <BookOpen className="w-3.5 h-3.5" />
              {leccion.periodo}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-stone-200/70 text-stone-700">
              {leccion.genero}
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight leading-snug">
            {leccion.titulo}
          </h2>
          <p className="mt-1.5 font-serif italic text-base text-stone-600">
            {leccion.autor}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-sans text-stone-500">
            <span className="inline-flex items-center gap-1">
              <Quote className="w-3.5 h-3.5 text-amber-700" />
              Hacé clic en una línea para citarla en el chat
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              Palabras subrayadas tienen glosario
            </span>
          </div>
        </div>

        {/* Texto literario numerado */}
        <div className="font-serif text-[17px] sm:text-[18px] leading-[1.85] space-y-1 pb-6">
          {leccion.lineas.map((linea, idx) => {
            const numeroLinea = idx + 1;
            const isSelected = lineaSeleccionada === numeroLinea;
            const separador = leccion.separadoresAntesDeLinea?.[idx];

            return (
              <React.Fragment key={numeroLinea}>
                {separador && (
                  <div className="pt-4 pb-1.5 first:pt-0">
                    <span className="font-sans text-xs font-semibold uppercase tracking-widest text-amber-800/90 border-b border-amber-300/60 pb-0.5">
                      {separador}
                    </span>
                  </div>
                )}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSeleccionarLinea(numeroLinea, linea)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSeleccionarLinea(numeroLinea, linea);
                    }
                  }}
                  title="Clic para citar esta línea en tu respuesta"
                  className={`group flex items-start gap-3 sm:gap-4 px-2.5 py-1 -mx-2.5 rounded-md cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-yellow-100/90 ring-1 ring-amber-300/80 text-stone-950"
                      : "hover:bg-amber-50/80"
                  }`}
                >
                  <span
                    className={`select-none font-sans text-xs w-6 shrink-0 text-right pt-1.5 tabular-nums transition-colors ${
                      isSelected
                        ? "text-amber-800 font-bold"
                        : "text-stone-400 group-hover:text-stone-600"
                    }`}
                  >
                    {numeroLinea}
                  </span>
                  <span className="flex-1">{renderLineaConGlosario(linea, idx)}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Glosario rápido al pie */}
        {leccion.glosario.length > 0 && (
          <div className="mt-4 pt-5 border-t border-stone-200/90">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
              Glosario de la obra ({leccion.glosario.length} términos)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-sans text-xs">
              {leccion.glosario.map((item) => (
                <div
                  key={item.palabra}
                  className="bg-white/70 border border-stone-200/80 rounded-lg p-2.5"
                >
                  <span className="font-semibold text-stone-900 capitalize">
                    {item.palabra}:{" "}
                  </span>
                  <span className="text-stone-600">{item.definicion}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
