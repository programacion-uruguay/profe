import { NextResponse } from "next/server";
import { ETAPAS, LECCIONES, type EtapaId, type Leccion } from "@/data/lecciones";

interface HistorialItem {
  rol: "profesor" | "alumno";
  contenido: string;
}

interface TutorRequestBody {
  leccionId: string;
  etapaActual: EtapaId;
  nivelPista?: 1 | 2 | 3 | null;
  turnosUsados?: number;
  historial: HistorialItem[];
}

const MAX_CHARS = 600;
const MAX_TURNOS = 20;
const MAX_HISTORIAL_ENVIADO = 8;

function construirSystemPrompt(
  leccion: Leccion,
  etapaActual: EtapaId,
  nivelPista: 1 | 2 | 3 | null | undefined
): string {
  const textoNumerado = leccion.lineas
    .map((linea, i) => `${i + 1}. ${linea}`)
    .join("\n");

  const etapaInfo = ETAPAS.find((e) => e.id === etapaActual) ?? ETAPAS[0];
  const objetivoEtapa = leccion.objetivosEtapas[etapaActual];

  const instruccionPista = nivelPista
    ? `\nEL ALUMNO PIDIÓ UNA PISTA DE NIVEL ${nivelPista}:
- Nivel 1: Señalá únicamente el número de verso/línea clave donde debe fijarse, sin explicar todavía el recurso ni dar la respuesta.
- Nivel 2: Dale una pista conceptual breve (nombrando el fenómeno o preguntando por un término técnico) sin resolverla.
- Nivel 3: Dale exactamente la mitad de la respuesta o el inicio de la idea para que el alumno la complete con sus palabras y una cita.`
    : "";

  return `Sos un profesor de Literatura de 4.º año de liceo en Uruguay (ANEP / Educación Secundaria).
Hablás con voseo uruguayo natural y cercano ("fijate", "probá", "contame", "decime", "pensá"), pero exigís vocabulario técnico literario preciso (por ejemplo: yo lírico, narrador protagonista, metáfora, antítesis, ironía, hipérbole, personificación, anáfora, símil, paralelismo).

REGLAS PEDAGÓGICAS ESTRICTAS:
1. Nunca des la respuesta directa. Guiá siempre con preguntas cortas y claras (método socrático).
2. Detector de resumen: Si el alumno solo cuenta qué pasó en la historia (argumento) cuando se le pide analizar, frenalo amablemente explicando la diferencia entre resumir el argumento y hacer un análisis literario.
3. Exigencia de cita textual: No des por completa una respuesta analítica si el alumno no cita entre comillas ("...") la palabra, expresión o verso exacto del texto que la respalda.
4. Brevedad: Respondé en 2 a 4 oraciones claras como máximo. Podés usar **negritas** para destacar términos técnicos.
${instruccionPista}

TEXTO DE LA LECCIÓN ACTUAL:
Título: ${leccion.titulo}
Autor: ${leccion.autor} | Período: ${leccion.periodo} | Género: ${leccion.genero}
Texto numerado:
${textoNumerado}

ETAPA ACTUAL: ${etapaInfo.id}. ${etapaInfo.nombre} (${etapaInfo.descripcion})
Objetivo de esta etapa: ${objetivoEtapa}

FORMATO DE RESPUESTA OBLIGATORIO (JSON válido):
Devolvé exclusivamente un objeto JSON con esta estructura:
{
  "respuesta": "Tu respuesta breve y socrática al alumno",
  "avanzarEtapa": true o false
}
Regla para "avanzarEtapa": ponelo en true SOLO si el alumno cumplió el objetivo de la etapa actual (y citó entre comillas si corresponde analizar o justificar) y NO pidió pista en este turno; en caso contrario, false.`;
}

function generarRespuestaDemo(
  leccion: Leccion,
  etapaActual: EtapaId,
  nivelPista: 1 | 2 | 3 | null | undefined,
  ultimoMensaje: string
): { respuesta: string; siguienteEtapa: EtapaId } {
  const tieneCita = /"[^"]{3,}"|«[^»]{3,}»/.test(ultimoMensaje);

  // Pistas por lección y etapa en Modo Demo
  if (nivelPista) {
    const pistasPorLeccion: Record<
      string,
      Record<EtapaId, Record<1 | 2 | 3, string>>
    > = {
      "romance-enamorado-muerte": {
        1: {
          1: "Fijate en los **versos 1 al 6**: ahí aparece el contraste inicial antes de que empiece el diálogo.",
          2: "Pensá en la voz del **yo lírico**: pasa de un ambiente íntimo y amoroso a una presencia fría e inesperada. ¿Qué representa esa 'señora tan blanca'?",
          3: "Podés empezar así: *El yo lírico está soñando con su amor, pero irrumpe una figura opuesta que es...* Completalo citando el verso 5 o 6 entre comillas.",
        },
        2: {
          1: "Mirá con atención el **verso 6** y los **versos 11 al 13**.",
          2: "Hay dos recursos clave: una comparación explícita (**símil**) con la nieve y una **personificación** (la Muerte que entra y dialoga). ¿Cuál ves más claro?",
          3: "Fijate: en el verso 6 aparece un **símil** cuando compara a la señora con la nieve, y en el verso 12 la Muerte aparece personificada como... ¡Completalo con tu cita!",
        },
        3: {
          1: "Revisá los **versos 13 al 16**, donde el tono se vuelve urgente.",
          2: "Elegí una afirmación sobre el poder inevitable de la Muerte y respaldala copiando entre comillas las palabras exactas del diálogo final.",
          3: "Probá armar tu justificación así: *La Muerte es inflexible frente al ruego humano, como se ve cuando dice \"...\"*. ¡Agregá la cita exacta!",
        },
        4: {
          1: "Volvé a mirar el recorrido desde el **verso 1** hasta el **verso 16**.",
          2: "Para cerrar, conectá el tema de la **fugacidad de la vida** con cómo el romance pasa del sueño al límite del tiempo.",
          3: "Podés cerrar diciendo: *Este romance muestra cómo la muerte interrumpe el deseo amoroso de golpe, pasando de un sueño a tener apenas \"...\"*. Completalo con la cita.",
        },
      },
      "lazarillo-toro-piedra": {
        1: {
          1: "Fijate en las **líneas 10 a 13**, justo después de que el ciego se ríe.",
          2: "No te quedes solo en el golpe: fijate en el cambio de actitud del **narrador protagonista** al pasar de la ingenuidad a la desconfianza.",
          3: "Podés responder: *Después de la burla, Lázaro deja atrás su ingenuidad infantil y comprende que está solo, por eso decide que debe...* ¡Completalo citando la línea 12 o 13!",
        },
        2: {
          1: "Mirá las **líneas 7 y 8**, y luego las **líneas 10 y 11**.",
          2: "Buscá una **ironía** (llama 'cornada' al golpe contra una estatua) y una **metáfora** sobre estar 'dormido' y 'despertar'.",
          3: "Te doy la mitad: *El narrador usa la **metáfora** del sueño y el despertar para explicar su cambio interior cuando dice que despertó de \"...\"*. ¡Completalo!",
        },
        3: {
          1: "Concentrate en la **línea 9** o en la **línea 12**.",
          2: "Citá entre comillas la frase exacta donde el ciego le da la lección o donde Lázaro decide estar alerta.",
          3: "Podés justificar así: *El aprendizaje picaresco se resume en la advertencia del ciego cuando le dice \"...\"*. Poné la cita exacta entre comillas.",
        },
        4: {
          1: "Repasá las **líneas 5 y 10-13** para ver el antes y el después.",
          2: "Cerrá explicando por qué este episodio inaugura el aprendizaje del pícaro: sobrevivir usando el ingenio.",
          3: "Armá tu cierre así: *Este episodio marca el inicio de la picaresca porque Lázaro abandona la \"...\" y entiende que debe valerse por sí mismo.* ¡Completalo!",
        },
      },
      "becquer-rimas-xxi-liii": {
        1: {
          1: "Compará el **verso 4** de la Rima XXI con el **verso 12** de la Rima LIII.",
          2: "Pensá en cómo el **yo lírico** idealiza a la amada como fuente de creación en la primera rima, mientras en la segunda lamenta un amor irrepetible.",
          3: "Podés empezar: *En la Rima XXI el yo lírico identifica a la mujer con la poesía misma, mientras que en la Rima LIII domina la melancolía porque...* ¡Sumale una cita!",
        },
        2: {
          1: "Fijate en el inicio y cierre de las estrofas de la Rima LIII: **versos 5, 12, 13, 20, 21 y 28**.",
          2: "Observá la repetición estructural (**paralelismo** y **anáfora** con 'Volverán...' / '¡esas... no volverán!') y el **símil** del verso 19.",
          3: "Te ayudo con la mitad: *Bécquer construye una **antítesis** entre lo que la naturaleza repite con \"Volverán...\" y el amor único que se pierde con \"...\"*. ¡Completalo!",
        },
        3: {
          1: "Mirá los **versos 25 al 28** para ver cómo caracteriza la intensidad de su amor.",
          2: "Justificá el carácter casi sagrado del amor romántico citando entre comillas la comparación del final.",
          3: "Podés escribir: *El yo lírico eleva su sentimiento a una devoción absoluta al compararlo con \"...\"*. ¡Agregá la cita exacta!",
        },
        4: {
          1: "Conectá el cierre de la **Rima XXI (v. 4)** con el cierre de la **Rima LIII (v. 28)**.",
          2: "Pensá en la visión romántica del amor: único, absoluto e irrepetible frente al paso del tiempo.",
          3: "Cerrá con esta base: *En ambas rimas el sentimiento amoroso es el centro de la experiencia poética, aunque en la LIII queda la certeza de que \"...\"*. ¡Completalo!",
        },
      },
    };

    const pistaTexto =
      pistasPorLeccion[leccion.id]?.[etapaActual]?.[nivelPista] ??
      "Fijate en los versos centrales del fragmento y probá citar entre comillas la expresión que más te llame la atención.";

    return {
      respuesta: pistaTexto,
      siguienteEtapa: etapaActual,
    };
  }

  // Detector simple de respuesta muy corta o meramente argumental
  const palabras = ultimoMensaje.trim().split(/\s+/).length;
  if (palabras < 5) {
    return {
      respuesta:
        "Contame un poquito más, así lo trabajamos bien. Probá desarrollar tu idea en una o dos oraciones y **citar entre comillas** una palabra o verso del texto que la respalde.",
      siguienteEtapa: etapaActual,
    };
  }

  if (!tieneCita && (etapaActual === 2 || etapaActual === 3)) {
    return {
      respuesta:
        "Vas bien encaminado/a con la idea, pero acordate de la regla de oro en Literatura: **citá entre comillas** el fragmento exacto del texto que respalda lo que decís. Hacé clic en una línea de la pizarra para sumarla y probá de nuevo.",
      siguienteEtapa: etapaActual,
    };
  }

  // Avance progresivo en Modo Demo
  if (etapaActual === 1) {
    return {
      respuesta:
        "¡Muy bien! Identificaste el sentido central del texto. Ahora pasemos a **2. Recursos**: fijate en el lenguaje que usa el autor. ¿Qué **figura literaria** (como metáfora, símil, personificación, ironía o anáfora) reconocés? No olvides citarla entre comillas.",
      siguienteEtapa: 2,
    };
  }

  if (etapaActual === 2) {
    return {
      respuesta:
        "Excelente observación sobre los recursos expresivos y buen uso de la cita. Ahora en **3. Cita y justificación**: elegí otro verso o línea clave del texto, **citalo entre comillas** y explicá con tus palabras por qué refuerza el tema principal de la obra.",
      siguienteEtapa: 3,
    };
  }

  if (etapaActual === 3) {
    return {
      respuesta:
        "¡Impecable justificación textual! Ya estamos en **4. Cierre**: en dos o tres líneas, integrá lo que vimos (voz del texto, recursos y citas) para explicar qué hace tan valiosa o representativa esta obra en su período literario.",
      siguienteEtapa: 4,
    };
  }

  return {
    respuesta:
      "¡Excelente síntesis de cierre! Lograste conectar la comprensión del texto, el análisis de sus recursos y la evidencia con citas textuales. Si querés, podés elegir otra lección arriba o reiniciar la clase para explorar otro enfoque.",
    siguienteEtapa: 4,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TutorRequestBody;

    const { leccionId, etapaActual, nivelPista, turnosUsados, historial } =
      body;

    const leccion = LECCIONES.find((l) => l.id === leccionId);
    if (!leccion) {
      return NextResponse.json(
        { error: "Lección no encontrada." },
        { status: 400 }
      );
    }

    if (![1, 2, 3, 4].includes(etapaActual)) {
      return NextResponse.json(
        { error: "Etapa inválida." },
        { status: 400 }
      );
    }

    if (typeof turnosUsados === "number" && turnosUsados > MAX_TURNOS) {
      return NextResponse.json(
        {
          error: `Se alcanzó el límite máximo de ${MAX_TURNOS} turnos por sesión.`,
        },
        { status: 429 }
      );
    }

    if (!Array.isArray(historial) || historial.length === 0) {
      return NextResponse.json(
        { error: "Historial inválido." },
        { status: 400 }
      );
    }

    const ultimoMensaje = historial[historial.length - 1]?.contenido ?? "";
    if (ultimoMensaje.length > MAX_CHARS) {
      return NextResponse.json(
        {
          error: `El mensaje supera el límite de ${MAX_CHARS} caracteres.`,
        },
        { status: 400 }
      );
    }

    // Recortar a los últimos 8 mensajes para proteger la cuota
    const historialReciente = historial.slice(-MAX_HISTORIAL_ENVIADO);
    const apiKey = process.env.GEMINI_API_KEY;

    // Modo Demo si no existe GEMINI_API_KEY
    if (!apiKey) {
      const demo = generarRespuestaDemo(
        leccion,
        etapaActual,
        nivelPista,
        ultimoMensaje
      );
      return NextResponse.json({
        respuesta: demo.respuesta,
        siguienteEtapa: demo.siguienteEtapa,
        modoDemo: true,
      });
    }

    const systemPrompt = construirSystemPrompt(leccion, etapaActual, nivelPista);

    const contents = historialReciente.map((msg) => ({
      role: msg.rol === "profesor" ? "model" : "user",
      parts: [{ text: msg.contenido }],
    }));

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents,
          generationConfig: {
            maxOutputTokens: 350,
            temperature: 0.7,
            responseMimeType: "application/json",
            thinkingConfig: {
              thinkingBudget: 0,
            },
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorDetail = await geminiResponse.text();
      console.error("Error de Gemini API:", geminiResponse.status, errorDetail);
      return NextResponse.json(
        { error: "Error al comunicarse con el modelo de IA." },
        { status: 502 }
      );
    }

    const geminiData = await geminiResponse.json();
    const rawText: string =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let respuesta =
      "Fijate de nuevo en el texto y contame qué recurso o idea ves respaldada con una cita entre comillas.";
    let avanzarEtapa = false;

    try {
      const parsed = JSON.parse(rawText);
      if (typeof parsed.respuesta === "string" && parsed.respuesta.trim()) {
        respuesta = parsed.respuesta.trim();
      }
      if (typeof parsed.avanzarEtapa === "boolean") {
        avanzarEtapa = parsed.avanzarEtapa;
      }
    } catch {
      if (rawText.trim()) {
        respuesta = rawText.trim();
      }
    }

    const siguienteEtapa: EtapaId =
      avanzarEtapa && !nivelPista && etapaActual < 4
        ? ((etapaActual + 1) as EtapaId)
        : etapaActual;

    return NextResponse.json({
      respuesta,
      siguienteEtapa,
      modoDemo: false,
    });
  } catch (error) {
    console.error("Error en /api/tutor:", error);
    return NextResponse.json(
      { error: "Error interno del servidor." },
      { status: 500 }
    );
  }
}
