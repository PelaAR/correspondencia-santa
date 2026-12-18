import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-no24pm";
const COLECCION_CARTAS = "cartas";

export interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

export interface NuevaCartaDoc {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

const globalFirestore = globalThis as typeof globalThis & {
  __correspondenciaSantaFirestore?: Firestore;
};

function getFirestore(): Firestore {
  if (!globalFirestore.__correspondenciaSantaFirestore) {
    // Usa Application Default Credentials (ADC) automáticamente (sin API keys ni JSON).
    globalFirestore.__correspondenciaSantaFirestore = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return globalFirestore.__correspondenciaSantaFirestore;
}

function serializarFecha(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string") {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y la respuesta de Santa en la colección `cartas`
 * usando timestamp del servidor (`FieldValue.serverTimestamp()`).
 */
export async function guardarCartaEnFirestore(
  datos: NuevaCartaDoc
): Promise<{ id: string }> {
  const db = getFirestore();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return { id: docRef.id };
}

/**
 * Devuelve las cartas más recientes ordenadas por `createdAt` descendente,
 * exponiendo únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`.
 */
export async function obtenerCartasRecientes(
  limite = 20
): Promise<CartaPublica[]> {
  const db = getFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: serializarFecha(data.createdAt),
    };
  });
}
