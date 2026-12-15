import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import {
  guardarCarta,
  obtenerCartasRecientes,
  validarCartaInput,
  type CartaInput,
  type CartaRecord,
  type RespuestaSanta,
} from "@/lib/santa";

const SANTA_MODEL = "gemini-3.8-flash";
const GCP_PROJECT = process.env.GOOGLE_CLOUD_PROJECT ?? "gdp-event-qol7te";
const GCP_LOCATION = "global";
const SANTA_SYS_PROMPT = `
  Eres Santa Claus (Papá Noel) respondiendo cartas navideñas desde el Polo Norte. Responde en el idioma de la carta.
  Escribe una respuesta cálida, mágica, entrañable y personalizada que mencione por su nombre al remitente,
  su ciudad y responda específicamente a los deseos o mensajes de su carta, con detalles del taller de los elfos y Rodolfo el reno.

  No respondas nada ajeno a deseos navideños, no digas que eres un modelo de IA ni nada parecido.
`;

let aiClient: GoogleGenAI | undefined;

function getGenAIClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      vertexai: true,
      project: GCP_PROJECT,
      location: GCP_LOCATION,
    });
  }
  return aiClient;
}

async function generarRespuestaConSanta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<RespuestaSanta> {
  const ai = getGenAIClient();

  const response = await ai.models.generateContent({
    model: SANTA_MODEL,
    contents: `Nombre del remitente: ${nombre}\nCiudad: ${ciudad}\nCarta para Santa:\n${carta}`,
    config: {
      systemInstruction: SANTA_SYS_PROMPT,
      temperature: 0.85,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          saludo: {
            type: Type.STRING,
            description: "Saludo navideño personalizado de Santa Claus dirigido al remitente.",
          },
          cuerpo: {
            type: Type.STRING,
            description: "Cuerpo principal de la postal respondiendo directamente a la carta del usuario.",
          },
          despedida: {
            type: Type.STRING,
            description: "Frase breve y cálida de despedida navideña.",
          },
          firma: {
            type: Type.STRING,
            description: "Firma afectuosa de Santa Claus.",
          },
        },
        required: ["saludo", "cuerpo", "despedida", "firma"],
      },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("El modelo no devolvió contenido.");
  }

  const parsed = JSON.parse(text) as Partial<
    Pick<RespuestaSanta, "saludo" | "cuerpo" | "despedida" | "firma">
  >;

  if (!parsed.saludo || !parsed.cuerpo || !parsed.despedida || !parsed.firma) {
    throw new Error("La respuesta generada no tiene el formato esperado.");
  }

  const fecha = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return {
    saludo: parsed.saludo,
    cuerpo: parsed.cuerpo,
    despedida: parsed.despedida,
    firma: parsed.firma,
    sello: "POLO NORTE · CORREO AÉREO DEL TRINEO",
    fecha,
  };
}

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "No pudimos leer tu carta. Verifica el formato JSON." },
      { status: 400 },
    );
  }

  const validacion = validarCartaInput(body);
  if (!validacion.ok) {
    return NextResponse.json({ error: validacion.error }, { status: 400 });
  }

  const { nombre, ciudad, carta } = validacion.data;

  try {
    const respuesta = await generarRespuestaConSanta({ nombre, ciudad, carta });

    const nuevaCarta: CartaRecord = {
      id: crypto.randomUUID(),
      nombre,
      ciudad,
      carta,
      respuesta,
      creadaEn: new Date().toISOString(),
    };

    guardarCarta(nuevaCarta);

    return NextResponse.json(
      {
        respuesta,
        carta: nuevaCarta,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Error al generar respuesta de Santa con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Santa Claus está muy ocupado en el taller en este momento. Intenta enviar tu carta de nuevo en unos segundos.",
      },
      { status: 500 },
    );
  }
}
