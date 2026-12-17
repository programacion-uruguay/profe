export type EtapaId = 1 | 2 | 3 | 4;

export interface GlosarioItem {
  palabra: string;
  definicion: string;
}

export interface Leccion {
  id: string;
  titulo: string;
  subtitulo?: string;
  autor: string;
  periodo: string;
  genero: string;
  lineas: string[];
  separadoresAntesDeLinea?: Record<number, string>;
  glosario: GlosarioItem[];
  mensajeInicial: string;
  objetivosEtapas: Record<EtapaId, string>;
}

export const ETAPAS: { id: EtapaId; nombre: string; descripcion: string }[] = [
  { id: 1, nombre: "Comprensión", descripcion: "Sentido global y voz del texto" },
  { id: 2, nombre: "Recursos", descripcion: "Figuras y procedimientos literarios" },
  { id: 3, nombre: "Cita y justificación", descripcion: "Evidencia textual entre comillas" },
  { id: 4, nombre: "Cierre", descripcion: "Síntesis interpretativa" },
];

export const LECCIONES: Leccion[] = [
  {
    id: "romance-enamorado-muerte",
    titulo: "Romance del enamorado y la muerte",
    autor: "Anónimo (Romancero viejo)",
    periodo: "Edad Media",
    genero: "Lírica / Épica tradicional",
    lineas: [
      "Un sueño soñaba anoche,",
      "soñito del alma mía,",
      "soñaba con mis amores,",
      "que en mis brazos los tenía.",
      "Vi entrar señora tan blanca,",
      "muy más blanca que la nieve fría.",
      "—¿Por dónde has entrado, amor?",
      "¿Cómo has entrado, mi vida?",
      "Las puertas están cerradas,",
      "ventanas y celosías.",
      "—No soy el amor, amante:",
      "la Muerte que Dios te envía.",
      "—¡Ay, Muerte tan rigurosa,",
      "déjame vivir un día!",
      "—Un día no puede ser,",
      "una hora tienes de vida.",
    ],
    glosario: [
      {
        palabra: "soñito",
        definicion:
          "Sueño breve, dulce o íntimo (diminutivo afectivo de 'sueño').",
      },
      {
        palabra: "celosías",
        definicion:
          "Enrejados o listones de madera que cubren las ventanas para ver sin ser visto.",
      },
      {
        palabra: "envía",
        definicion:
          "Manda o hace llegar; aquí presenta a la Muerte como mensajera inevitable.",
      },
      {
        palabra: "rigurosa",
        definicion:
          "Severa, inflexible, que no admite súplicas ni compasión.",
      },
    ],
    mensajeInicial:
      "¡Hola! Qué bueno trabajar este clásico medieval juntos. Leé con calma los 16 versos en la pizarra de la izquierda (recordá que podés hacer clic en cualquier verso para citarlo). Para arrancar en esta etapa de **Comprensión**: ¿quién está hablando al comienzo del poema y qué contraste fuerte aparece cuando entra la figura femenina en el verso 5?",
    objetivosEtapas: {
      1: "Identificar al yo lírico (y luego el diálogo dramático) y el contraste inicial entre el sueño amoroso y la irrupción de la Muerte.",
      2: "Reconocer recursos expresivos como la personificación de la Muerte, el símil ('más blanca que la nieve fría'), las anáforas o el diálogo directo.",
      3: "Justificar una interpretación citando textualmente versos entre comillas (por ejemplo, el contraste entre amor y muerte o la súplica final).",
      4: "Integrar sentido, recursos y cita en una conclusión breve sobre la fugacidad de la vida en el romancero medieval.",
    },
  },
  {
    id: "lazarillo-toro-piedra",
    titulo: "Lazarillo de Tormes — Tratado I (El toro de piedra)",
    autor: "Anónimo (1554)",
    periodo: "Siglo de Oro",
    genero: "Narrativa (Novela picaresca)",
    lineas: [
      "Salimos de Salamanca, y, llegando a la puente, está a la entrada della",
      "un animal de piedra, que casi tiene forma de toro, y el ciego mandóme",
      "que llegase cerca del animal, y, allí puesto, me dijo:",
      "«Lázaro, llega el oído a este toro y oirás gran ruido dentro dél.»",
      "Yo simplemente llegué, creyendo ser ansí. Y como sintió que tenía",
      "la cabeza par de la piedra, afirmó recio la mano y diome una gran",
      "calabazada en el diablo del toro, que más de tres días me duró el",
      "dolor de la cornada, y díjome:",
      "«Necio, aprende, que el mozo del ciego un punto ha de saber más que el diablo.»",
      "Y rió mucho la burla. Pareciome que en aquel instante desperté de la",
      "simpleza en que, como niño, dormido estaba. Dije entre mí:",
      "«Verdad dice éste, que me cumple avivar el ojo y avisar, pues solo soy,",
      "y pensar cómo me sepa valer.»",
    ],
    glosario: [
      {
        palabra: "della",
        definicion: "Contracción antigua de 'de ella' (referida a la puente).",
      },
      {
        palabra: "ansí",
        definicion: "Forma arcaica de 'así'.",
      },
      {
        palabra: "recio",
        definicion: "Fuerte, con vigor o violencia.",
      },
      {
        palabra: "calabazada",
        definicion:
          "Golpe fuerte dado con la cabeza o en la cabeza contra algo duro.",
      },
      {
        palabra: "necio",
        definicion:
          "Ignorante, ingenuo o falto de malicia y astucia para la vida.",
      },
      {
        palabra: "mozo",
        definicion:
          "Joven o criado que sirve y guía a un amo (aquí, el lazarillo).",
      },
      {
        palabra: "simpleza",
        definicion:
          "Ingenuidad extrema, inocencia propia de quien aún no conoce el engaño.",
      },
      {
        palabra: "avivar",
        definicion: "Despertar el ingenio, ponerse alerta y atento.",
      },
    ],
    mensajeInicial:
      "¡Bienvenido/a al Siglo de Oro! Este episodio del *Lazarillo* es clave en 4.º año. Leé el fragmento en la pizarra (si ves palabras raras subrayadas, pasá el cursor o hacé clic para ver el glosario). Para empezar con la **Comprensión**: más allá del golpe físico, ¿qué cambio interior ocurre en el narrador protagonista después de la burla del ciego?",
    objetivosEtapas: {
      1: "Distinguir al narrador protagonista en primera persona (Lázaro adulto que recuerda su infancia) y comprender el paso de la inocencia a la astucia.",
      2: "Identificar recursos como la ironía ('gran ruido', 'cornada' de un toro de piedra), la metáfora del despertar ('dormido estaba') y el contraste entre voz narrativa y diálogo.",
      3: "Respaldar el análisis del aprendizaje picaresco con citas textuales exactas entre comillas.",
      4: "Sintetizar por qué este episodio marca el inicio del aprendizaje picaresco y la pérdida de la inocencia de Lázaro.",
    },
  },
  {
    id: "becquer-rimas-xxi-liii",
    titulo: "Rima XXI y Rima LIII",
    autor: "Gustavo Adolfo Bécquer",
    periodo: "Romanticismo",
    genero: "Lírica",
    lineas: [
      "¿Qué es poesía?, dices mientras clavas",
      "en mi pupila tu pupila azul.",
      "¿Qué es poesía? ¿Y tú me lo preguntas?",
      "Poesía... eres tú.",
      "Volverán las oscuras golondrinas",
      "en tu balcón sus nidos a colgar,",
      "y otra vez con el ala a sus cristales",
      "jugando llamarán.",
      "Pero aquellas que el vuelo refrenaban",
      "tu hermosura y mi dicha a contemplar,",
      "aquellas que aprendieron nuestros nombres...",
      "¡esas... no volverán!",
      "Volverán las tupidas madreselvas",
      "de tu jardín las tapias a escalar,",
      "y otra vez a la tarde aún más hermosas",
      "sus flores se abrirán.",
      "Pero aquellas, cuajadas de rocío,",
      "cuyas gotas mirábamos temblar",
      "y caer como lágrimas del día...",
      "¡esas... no volverán!",
      "Volverán del amor en tus oídos",
      "las palabras ardientes a sonar;",
      "tu corazón de su profundo sueño",
      "tal vez despertará.",
      "Pero mudo y absorto y de rodillas,",
      "como se adora a Dios ante su altar,",
      "como yo te he querido... desengáñate,",
      "¡así no te querrán!",
    ],
    separadoresAntesDeLinea: {
      0: "Rima XXI",
      4: "Rima LIII",
    },
    glosario: [
      {
        palabra: "pupila",
        definicion:
          "Abertura central del ojo; aquí funciona por sinécdoque para referirse a la mirada o los ojos.",
      },
      {
        palabra: "refrenaban",
        definicion: "Contenían o detenían el impulso del vuelo.",
      },
      {
        palabra: "dicha",
        definicion: "Felicidad plena, alegría compartida.",
      },
      {
        palabra: "tupidas",
        definicion: "Muy densas, espesas y cubiertas de hojas o flores.",
      },
      {
        palabra: "madreselvas",
        definicion: "Plantas trepadoras de flores muy aromáticas.",
      },
      {
        palabra: "tapias",
        definicion: "Muros o paredes que rodean un jardín o patio.",
      },
      {
        palabra: "cuajadas",
        definicion:
          "Llenas o cubiertas por completo (aquí, de gotas de rocío).",
      },
      {
        palabra: "absorto",
        definicion:
          "Profundamente admirado, concentrado o conmovido ante algo.",
      },
    ],
    mensajeInicial:
      "¡Qué dupla romántica tenemos hoy! En la pizarra tenés la **Rima XXI** (versos 1 al 4) y la **Rima LIII** (versos 5 al 28). Fijate cómo cambia el tono de una a otra. Para empezar en **Comprensión**: ¿qué relación construye el yo lírico entre el amor y la poesía en la Rima XXI, y qué sentimiento domina en cambio en la Rima LIII?",
    objetivosEtapas: {
      1: "Comprender la identificación entre mujer/amor y poesía en la Rima XXI, y la contraposición entre el ciclo de la naturaleza y el amor irrepetible en la Rima LIII.",
      2: "Analizar recursos románticos: paralelismo y anáfora ('Volverán...' / '¡esas... no volverán!'), antítesis, símil ('como lágrimas del día', 'como se adora a Dios'), hipérbaton y personificación.",
      3: "Sostener la lectura analítica citando versos precisos entre comillas de ambas rimas.",
      4: "Cerrar integrando la visión romántica del amor absoluto e irrepetible en Bécquer.",
    },
  },
];
