import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { generarRespuesta, type CartaRegistro } from "@/lib/santa";
import { guardarCartaEnFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

const MAX_LARGO_CARTA = 500;
const MAX_LARGO_CAMPO_CORTO = 80;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Faltan los datos de la carta." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta deben ser texto." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviarla.",
      },
      { status: 400 }
    );
  }

  if (nombreLimpio.length > MAX_LARGO_CAMPO_CORTO) {
    return NextResponse.json(
      {
        error: `El nombre no puede superar los ${MAX_LARGO_CAMPO_CORTO} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (ciudadLimpia.length > MAX_LARGO_CAMPO_CORTO) {
    return NextResponse.json(
      {
        error: `La ciudad no puede superar los ${MAX_LARGO_CAMPO_CORTO} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_LARGO_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_LARGO_CARTA} caracteres.`,
      },
      { status: 400 }
    );
  }

  let respuesta: string;

  try {
    respuesta = await generarRespuesta({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
    });
  } catch (err) {
    console.error("Error al generar la respuesta de Santa con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Los elfos tuvieron un problema al contactar el taller del Polo Norte. Intenta nuevamente en unos segundos.",
      },
      { status: 502 }
    );
  }

  let id: string = randomUUID();
  let guardado = false;
  const createdAt = new Date().toISOString();

  // Si Firestore falla, registramos el error pero igual devolvemos la respuesta de Santa.
  try {
    const resultado = await guardarCartaEnFirestore({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
      respuesta,
    });
    id = resultado.id;
    guardado = true;
  } catch (err) {
    console.error("Error al guardar la carta en Firestore:", err);
  }

  const registro: CartaRegistro = {
    id,
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
    respuesta,
    createdAt,
  };

  return NextResponse.json(
    { respuesta, carta: registro, guardado },
    { status: 201 }
  );
}
