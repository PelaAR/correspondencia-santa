import { NextResponse } from "next/server";
import { obtenerCartasRecientes } from "@/lib/firestore";

export const dynamic = "force-dynamic";

const LIMITE_CARTAS_RECIENTES = 20;

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientes(LIMITE_CARTAS_RECIENTES);
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (err) {
    console.error("Error al consultar cartas recientes en Firestore:", err);
    return NextResponse.json(
      {
        error: "No se pudieron cargar las cartas recientes en este momento.",
        cartas: [],
      },
      { status: 500 }
    );
  }
}
