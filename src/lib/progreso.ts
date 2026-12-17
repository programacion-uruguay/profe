import { supabase } from "@/lib/supabase";
import type { EtapaId } from "@/data/lecciones";

export interface ProgresoLeccion {
  leccion_id: string;
  etapa_actual: EtapaId;
  aprobada: boolean;
}

export type DiccionarioProgreso = Record<string, ProgresoLeccion>;

function normalizarEtapa(valor: unknown): EtapaId {
  if (valor === 1 || valor === 2 || valor === 3 || valor === 4) {
    return valor;
  }
  return 1;
}

export async function obtenerProgresoAlumno(
  userId: string
): Promise<DiccionarioProgreso> {
  if (!supabase || !userId) {
    return {};
  }

  const { data, error } = await supabase
    .from("progreso_lecciones")
    .select("leccion_id, etapa_actual, aprobada")
    .eq("user_id", userId);

  if (error || !data) {
    console.error("Error al obtener progreso de Supabase:", error?.message);
    return {};
  }

  const diccionario: DiccionarioProgreso = {};
  for (const row of data) {
    if (typeof row.leccion_id === "string") {
      diccionario[row.leccion_id] = {
        leccion_id: row.leccion_id,
        etapa_actual: normalizarEtapa(row.etapa_actual),
        aprobada: Boolean(row.aprobada),
      };
    }
  }

  return diccionario;
}

export async function guardarProgresoAlumno(
  userId: string,
  leccionId: string,
  etapaActual: number,
  aprobada: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase || !userId) {
    return { ok: false, error: "Supabase no está configurado." };
  }

  const { error } = await supabase.from("progreso_lecciones").upsert(
    {
      user_id: userId,
      leccion_id: leccionId,
      etapa_actual: normalizarEtapa(etapaActual),
      aprobada,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,leccion_id" }
  );

  if (error) {
    console.error("Error al guardar progreso en Supabase:", error.message);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
