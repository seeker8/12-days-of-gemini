import { NextResponse } from "next/server";
import {
  generarRespuesta,
  guardarCarta,
  obtenerCartasRecientes,
  validarCartaInput,
  type CartaRecord,
} from "@/lib/santa";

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
  const respuesta = await generarRespuesta({ nombre, ciudad, carta });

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
      carta: nuevaCarta,
      respuesta,
    },
    { status: 201 },
  );
}
