export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_CARTAS = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  saludo: string;
  cuerpo: string;
  despedida: string;
  firma: string;
  sello: string;
  fecha: string;
  nivel_espiritu_navideno: number;
}

export interface CartaRecord {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaSanta;
  creadaEn: string;
}

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: RespuestaSanta;
  createdAt: string | null;
  carta?: string;
}

type PlantillaBuilder = (input: CartaInput) => Omit<RespuestaSanta, "sello" | "fecha">;

const PLANTILLAS_SANTA: PlantillaBuilder[] = [
  ({ nombre, ciudad }) => ({
    saludo: `¡Jo, jo, jo! Querido/a ${nombre}:`,
    cuerpo: `Muchas gracias por enviarme tu carta desde ${ciudad}. Esta mañana, mientras nevaba suavemente sobre el taller, los elfos la colocaron junto a mi taza de chocolate caliente y la leí con una gran sonrisa. Ya anoté tus deseos en mi libro dorado y le pedí a Rodolfo que vaya preparando su nariz brillante para iluminar el camino del trineo rumbo a ${ciudad}.`,
    despedida: "Sigue llenando tus días de alegría, amabilidad y espíritu navideño.",
    firma: "Con todo mi cariño, Santa Claus",
    nivel_espiritu_navideno: 9,
  }),
  ({ nombre, ciudad }) => ({
    saludo: `¡Feliz Navidad desde el Polo Norte, ${nombre}!`,
    cuerpo: `Agradezco de corazón las palabras tan bonitas que me escribiste desde ${ciudad}. Los elfos carpinteros y empaquetadores hicieron una pausa en el taller para escuchar tu carta y aplaudieron con entusiasmo. Nuestro trineo ya está casi listo y Rodolfo practica sus mejores vuelos para que la magia de la Navidad llegue puntual a tu hogar en ${ciudad}.`,
    despedida: "No dejes de creer en la magia de estas fechas tan especiales.",
    firma: "Tu amigo del Polo Norte, Santa",
    nivel_espiritu_navideno: 10,
  }),
  ({ nombre, ciudad }) => ({
    saludo: `¡Ho, ho, ho! Hola, ${nombre}:`,
    cuerpo: `Tu carta llegó volando hasta mi escritorio aquí en el Polo Norte, ¡y qué alegría me dio saber de ti en ${ciudad}! Muchas gracias por tomarte el tiempo de escribirme. Los elfos ya están revisando cada detalle en el taller mientras los renos, con Rodolfo al frente, alistan el trineo para cruzar el cielo estrellado hasta ${ciudad}.`,
    despedida: "Te envío un abrazo enorme lleno de galletas de jengibre y buenos deseos.",
    firma: "Siempre tuyo, Papá Noel",
    nivel_espiritu_navideno: 9,
  }),
  ({ nombre, ciudad }) => ({
    saludo: `Querido/a ${nombre} de ${ciudad}:`,
    cuerpo: `¡Qué emoción recibir tu carta en el buzón mágico del Polo Norte! Gracias por compartir tus pensamientos e ilusiones conmigo. En cuanto la leí, llamé a mis elfos de confianza para guardar tu mensaje en un lugar especial, y Rodolfo relinchó feliz al saber que pronto sobrevolaremos ${ciudad} en el trineo navideño.`,
    despedida: "Recuerda compartir una sonrisa con quienes te rodean; ese es el mejor regalo.",
    firma: "Con afecto invernal, Santa Claus",
    nivel_espiritu_navideno: 8,
  }),
  ({ nombre, ciudad }) => ({
    saludo: `¡Saludos nevados hasta ${ciudad}, ${nombre}!`,
    cuerpo: `Muchas gracias por tu hermosa carta; llegó justo a tiempo mientras revisaba los mapas de ruta junto a la chimenea. Los elfos ya envolvieron un poco de polvo de estrellas para tu visita y Rodolfo está más que listo para guiar el trineo hasta los tejados de ${ciudad} en Nochebuena.`,
    despedida: "Que la paz, la música y la calidez navideña iluminen tu hogar.",
    firma: "Con mucho cariño, Santa",
    nivel_espiritu_navideno: 9,
  }),
];

/**
 * Genera la respuesta postal de Santa para una carta recibida.
 * Diseñada como función asíncrona independiente para poder reemplazarla
 * fácilmente en el futuro por una llamada a un modelo de IA.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<RespuestaSanta> {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];
  const contenido = plantilla({ nombre, ciudad, carta });

  const fecha = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return {
    ...contenido,
    sello: "POLO NORTE · CORREO AÉREO DEL TRINEO",
    fecha,
  };
}

export type ValidacionCartaResult =
  | { ok: true; data: CartaInput }
  | { ok: false; error: string };

/**
 * Valida y normaliza los campos enviados desde el formulario o API.
 */
export function validarCartaInput(body: unknown): ValidacionCartaResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "El cuerpo de la solicitud no es válido." };
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre) {
    return { ok: false, error: "Por favor escribe tu nombre." };
  }

  if (!ciudad) {
    return { ok: false, error: "Por favor escribe tu ciudad." };
  }

  if (!carta) {
    return { ok: false, error: "Por favor escribe tu carta para Santa." };
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return {
      ok: false,
      error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${carta.length}).`,
    };
  }

  return {
    ok: true,
    data: { nombre, ciudad, carta },
  };
}

declare global {
  var __santaCartasStore: CartaRecord[] | undefined;
}

function getStore(): CartaRecord[] {
  if (!globalThis.__santaCartasStore) {
    globalThis.__santaCartasStore = [];
  }
  return globalThis.__santaCartasStore;
}

export function guardarCarta(record: CartaRecord): void {
  const store = getStore();
  store.unshift(record);
  if (store.length > MAX_STORED_CARTAS) {
    store.length = MAX_STORED_CARTAS;
  }
}

export function obtenerCartasRecientes(): CartaRecord[] {
  return [...getStore()];
}
