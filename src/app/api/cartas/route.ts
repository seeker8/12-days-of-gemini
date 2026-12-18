import type { Timestamp } from "@google-cloud/firestore";
import { connection, NextResponse } from "next/server";
import { getFirestoreClient, LETTERS_COLLECTION } from "@/lib/firestore";
import type { CartaReciente, RespuestaSanta } from "@/lib/santa";

// Note: `export const dynamic = "force-dynamic"` is omitted because `cacheComponents: true`
// in next.config.ts disallows it; `await connection()` ensures dynamic request-time execution.

interface LetterDocData {
  nombre?: string;
  ciudad?: string;
  respuesta?: RespuestaSanta;
  createdAt?: Timestamp | Date | string | null;
}

function serializeCreatedAt(value: LetterDocData["createdAt"]): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof (value as Timestamp).toDate === "function") {
    return (value as Timestamp).toDate().toISOString();
  }
  return null;
}

export async function GET() {
  await connection();
  try {
    const db = getFirestoreClient();
    const snapshot = await db
      .collection(LETTERS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const cartas: CartaReciente[] = snapshot.docs.map((doc) => {
      const data = doc.data() as LetterDocData;
      return {
        id: doc.id,
        nombre: data.nombre ?? "",
        ciudad: data.ciudad ?? "",
        respuesta: data.respuesta!,
        createdAt: serializeCreatedAt(data.createdAt),
      };
    });

    return NextResponse.json({ cartas }, { status: 200 });
  } catch (err) {
    console.error("Error al obtener las cartas recientes de Firestore:", err);
    return NextResponse.json(
      { error: "No pudimos obtener las cartas recientes." },
      { status: 500 },
    );
  }
}
