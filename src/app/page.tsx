"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { CartaRegistro } from "@/lib/santa";
import {
  detenerMusicaNavidena,
  iniciarMusicaNavidena,
  reproducirActivacionSistema,
  reproducirClickHEV,
  reproducirEnvioCarta,
  reproducirExplosionMicroondas,
  reproducirPipMicroondas,
  reproducirPostalRecibida,
} from "@/lib/audio";

const MAX_LARGO_CARTA = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Paz para el Sector C",
    texto:
      "Este año deseo mucha salud, paz y momentos felices para mi familia y todo el equipo del Sector C.",
  },
  {
    etiqueta: "Un aumento en Black Mesa",
    texto:
      "Después de 365 días sin accidentes en el laboratorio, me vendría genial un aumento navideño y unas vacaciones.",
  },
  {
    etiqueta: "Que nadie toque el microondas",
    texto:
      "Solo pido una Nochebuena tranquila y que nadie vuelva a explotar mi guiso en el microondas del Sector C.",
  },
  {
    etiqueta: "Una palanca nueva",
    texto:
      "Me porté muy bien todo el año y me encantaría una palanca de titanio bien brillante para el trabajo.",
  },
  {
    etiqueta: "Cero cascadas de resonancias",
    texto:
      "Mi mayor deseo para el año que viene es seguir trabajando en paz y sin ninguna cascada de resonancias.",
  },
  {
    etiqueta: "Un headcrab domesticado",
    texto:
      "Prometo cuidarlo bien: me haría muchísima ilusión un headcrab domesticado (como Lamarr) para las fiestas.",
  },
];

type PestanaBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActiva, setPostalActiva] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);

  const [sonidoActivo, setSonidoActivo] = useState(false);
  const [musicaActiva, setMusicaActiva] = useState(true);
  const [videoReproduciendo, setVideoReproduciendo] = useState(false);
  const [clicsMicroondas, setClicsMicroondas] = useState(0);
  const [flashHEV, setFlashHEV] = useState(false);

  const accidenteMicroondas = clicsMicroondas >= 3;
  const diasSinAccidentes = accidenteMicroondas ? 0 : 365;

  // Detener la música limpiamente al desmontar la página
  useEffect(() => {
    return () => {
      detenerMusicaNavidena();
    };
  }, []);

  // Pausa automáticamente la música mientras habla el Dr. Wallace Breen en el video
  useEffect(() => {
    if (musicaActiva && !videoReproduciendo) {
      iniciarMusicaNavidena();
    } else {
      detenerMusicaNavidena();
    }
  }, [musicaActiva, videoReproduciendo]);

  const cargarCartasRecientes = useCallback(async () => {
    setErrorRecientes(null);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      const data = (await res.json()) as {
        cartas?: CartaRegistro[];
        error?: string;
      };
      if (!res.ok) {
        setErrorRecientes(
          data.error ?? "No se pudieron cargar las cartas recientes."
        );
        return;
      }
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      setErrorRecientes(
        "No se pudo conectar con el buzón para cargar las cartas recientes."
      );
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  function alternarSonido() {
    const proximo = !sonidoActivo;
    setSonidoActivo(proximo);
    if (proximo) {
      reproducirActivacionSistema();
    }
  }

  function alternarMusica() {
    const proximo = !musicaActiva;
    setMusicaActiva(proximo);
    if (proximo && !videoReproduciendo) {
      iniciarMusicaNavidena();
    } else {
      detenerMusicaNavidena();
    }
  }

  function tocarMicroondas() {
    if (accidenteMicroondas) return;
    const siguiente = clicsMicroondas + 1;
    setClicsMicroondas(siguiente);

    if (siguiente < 3) {
      if (sonidoActivo) reproducirPipMicroondas(siguiente);
    } else {
      if (sonidoActivo) reproducirExplosionMicroondas();
      setFlashHEV(true);
      window.setTimeout(() => setFlashHEV(false), 800);
    }
  }

  function limpiarMicroondas() {
    setClicsMicroondas(0);
    if (sonidoActivo) reproducirActivacionSistema();
  }

  function aplicarSugerencia(textoSugerido: string) {
    setError(null);
    if (sonidoActivo) reproducirClickHEV();
    setCarta((actual) => {
      const limpia = actual.trim();
      if (!limpia) {
        return textoSugerido.slice(0, MAX_LARGO_CARTA);
      }
      if (limpia.includes(textoSugerido)) {
        return actual;
      }
      const combinada = `${limpia} ${textoSugerido}`;
      return combinada.slice(0, MAX_LARGO_CARTA);
    });
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu sector/ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_LARGO_CARTA) {
      setError(
        `Tu carta no puede superar los ${MAX_LARGO_CARTA} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setPestana("postal");
    if (sonidoActivo) reproducirEnvioCarta();

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaRegistro;
        guardado?: boolean;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Intenta nuevamente."
        );
        return;
      }

      const registro: CartaRegistro = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
            id: crypto.randomUUID(),
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            respuesta: data.respuesta,
            createdAt: new Date().toISOString(),
          };

      setPostalActiva(registro);
      setCarta("");
      if (sonidoActivo) reproducirPostalRecibida();

      if (data.guardado !== false) {
        void cargarCartasRecientes();
      } else {
        setCartasRecientes((previas) => [registro, ...previas].slice(0, 20));
      }
    } catch {
      setError(
        "Hubo un problema de conexión con el Polo Norte. Intenta de nuevo en unos segundos."
      );
    } finally {
      setEnviando(false);
    }
  }

  function abrirPostalDesdeRecientes(registro: CartaRegistro) {
    if (sonidoActivo) reproducirClickHEV();
    setPostalActiva(registro);
    setPestana("postal");
  }

  function cambiarPestana(nueva: PestanaBuzon) {
    if (nueva !== pestana && sonidoActivo) {
      reproducirClickHEV();
    }
    setPestana(nueva);
    if (nueva === "recientes") {
      void cargarCartasRecientes();
    }
  }

  const caracteresUsados = carta.length;
  const cercaDelLimite = caracteresUsados >= 450;

  return (
    <div id="inicio" className="min-h-screen">
      {/* Destello naranja HEV breve al detonar el microondas del Sector C */}
      {flashHEV && (
        <div
          aria-hidden="true"
          className="bm-hev-flash pointer-events-none fixed inset-0 z-50 bg-[#d96b16]"
        />
      )}

      {/* ========================================================= */}
      {/* PANTALLA INICIAL: MENSAJE DEL ADMINISTRADOR DE BLACK MESA */}
      {/* ========================================================= */}
      <section
        aria-labelledby="titulo-administrador"
        className="mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      >
        {/* Barra superior corporativa */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#57b5cb]/45 bg-[#0b151b]/85 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#dff4f9] uppercase shadow-md backdrop-blur-md">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d96b16] text-xs font-bold text-[#0c1419]"
            >
              λ
            </span>
            <span>Black Mesa Research Facility</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Cartel interactivo de días sin accidentes */}
            <button
              type="button"
              onClick={
                accidenteMicroondas ? limpiarMicroondas : tocarMicroondas
              }
              title={
                accidenteMicroondas
                  ? "Clic para limpiar el microondas y restaurar el contador"
                  : "Sala de descanso del Sector C · ¡Cuidado con el microondas!"
              }
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider uppercase shadow-md backdrop-blur-md transition ${
                accidenteMicroondas
                  ? "border-[#ff5a5f]/80 bg-[#4b1016]/92 text-[#ffd6d8] hover:bg-[#61151d]"
                  : "border-[#f29d38]/55 bg-[#0b151b]/85 text-[#f7d894] hover:border-[#f29d38]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  accidenteMicroondas
                    ? "animate-ping bg-[#ff5a5f]"
                    : "bg-[#3cd096] shadow-[0_0_8px_#3cd096]"
                }`}
              />
              <span>
                {diasSinAccidentes} días sin accidentes
                {accidenteMicroondas ? " · ¡ALERTA!" : " · Felices Fiestas"}
              </span>
            </button>

            {/* Control de efectos de sonido retro */}
            <button
              type="button"
              onClick={alternarSonido}
              aria-pressed={sonidoActivo}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider uppercase shadow-md backdrop-blur-md transition ${
                sonidoActivo
                  ? "border-[#3cd096]/65 bg-[#102d25]/92 text-[#9bf5cf]"
                  : "border-[#57b5cb]/45 bg-[#0b151b]/85 text-[#c7e4ec] hover:border-[#f29d38]"
              }`}
            >
              <span aria-hidden="true">{sonidoActivo ? "🔊" : "🔇"}</span>
              <span>FX: {sonidoActivo ? "ON" : "OFF"}</span>
            </button>

            {/* Control de música navideña ambiental */}
            <button
              type="button"
              onClick={alternarMusica}
              aria-pressed={musicaActiva}
              title="Música navideña suave (se pausa automáticamente al reproducir el video)"
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider uppercase shadow-md backdrop-blur-md transition ${
                musicaActiva
                  ? "border-[#f29d38]/75 bg-[#3b1e10]/92 text-[#ffe0a3]"
                  : "border-[#57b5cb]/45 bg-[#0b151b]/85 text-[#c7e4ec] hover:border-[#f29d38]"
              }`}
            >
              <span aria-hidden="true">{musicaActiva ? "🎶" : "🎵"}</span>
              <span>
                Música:{" "}
                {musicaActiva
                  ? videoReproduciendo
                    ? "PAUSA"
                    : "ON"
                  : "OFF"}
              </span>
            </button>
          </div>
        </div>

        {/* Comunicado central del Administrador */}
        <div className="my-auto py-8 sm:py-10">
          <div className="bm-console mx-auto max-w-4xl overflow-hidden rounded-3xl">
            <div className="bm-festive-stripe h-1.5 w-full" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#57b5cb]/20 bg-[#0a1318]/92 px-5 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-[#b7dce6] uppercase sm:px-8">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#f29d38] shadow-[0_0_8px_#f29d38]" />
                Comunicado Oficial de Fin de Año
              </span>
              <span className="text-[#f29d38]">OFICINA DEL ADMINISTRADOR</span>
            </div>

            <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 md:grid-cols-12 md:gap-8">
              {/* Transmisión en video oficial del Dr. Wallace Breen */}
              <div className="mx-auto w-full max-w-[260px] md:col-span-4 md:max-w-[280px]">
                <div className="overflow-hidden rounded-2xl border border-[#57b5cb]/45 bg-[#091217] p-1.5 shadow-[0_12px_28px_rgba(3,9,13,0.65)]">
                  <div className="overflow-hidden rounded-xl border border-[#f29d38]/45 bg-black">
                    <video
                      src="/dr-wallace-breen.mp4"
                      poster="/dr-wallace-breen.jpg"
                      controls
                      playsInline
                      preload="metadata"
                      onPlay={() => setVideoReproduciendo(true)}
                      onPause={() => setVideoReproduciendo(false)}
                      onEnded={() => setVideoReproduciendo(false)}
                      aria-label="Video de agradecimiento navideño del Dr. Wallace Breen, Administrador General de Black Mesa"
                      className="aspect-[9/16] max-h-[430px] w-full bg-black object-cover"
                    >
                      Tu navegador no soporta la reproducción de video HTML5.
                    </video>
                  </div>
                  <div className="mt-2 px-1.5 pb-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-serif text-sm font-bold text-[#fdf8ec]">
                        Dr. Wallace Breen
                      </p>
                      <span className="font-mono text-[10px] font-semibold text-[#57b5cb]">
                        λ // BM
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                      <span className="font-semibold tracking-wider text-[#f29d38]">
                        Administrador General
                      </span>
                      <span className="flex items-center gap-1 text-[#9cc2ce]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3cd096]" />
                        Video · 0:40
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mensaje navideño para el personal */}
              <div className="md:col-span-8">
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#57b5cb] uppercase">
                  ✦ Mensaje para todo el personal del complejo ✦
                </p>

                <h1
                  id="titulo-administrador"
                  className="mt-2.5 font-serif text-2xl leading-tight font-bold tracking-tight text-[#fdf8ec] sm:text-3xl lg:text-[38px]"
                >
                  &ldquo;Por otro año extraordinariamente productivo en Black
                  Mesa.&rdquo;
                </h1>

                <div className="mt-4 space-y-3 text-base leading-relaxed text-[#d9edf2] sm:text-[16.5px]">
                  <p>
                    Estimados investigadores, guardias de seguridad y personal
                    de operaciones:
                  </p>
                  <p>
                    En <strong className="text-[#fdf8ec]">Black Mesa</strong>{" "}
                    amamos y valoramos profundamente a nuestros empleados.
                    Gracias a su dedicación incansable, cerramos el año
                    celebrando{" "}
                    <span className="font-semibold text-[#f29d38]">
                      {accidenteMicroondas ? (
                        <>
                          <s className="text-[#ff8f96]/80">365</s> 0 días sin
                          accidentes
                        </>
                      ) : (
                        "365 días sin accidentes"
                      )}
                    </span>{" "}
                    dignos de mención —si pasamos por alto aquel pequeño
                    incidente con el microondas de la sala de descanso del
                    Sector C.
                  </p>
                  <p>
                    Como agradecimiento especial de la Gerencia, hemos
                    habilitado un enlace directo desde la recepción con el{" "}
                    <strong className="text-[#fdf8ec]">Polo Norte</strong> para
                    que puedas escribirle tu carta navideña oficial a Santa
                    Claus.
                  </p>
                </div>

                {/* Pie con firma, sello y Easter egg del microondas del Sector C */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#57b5cb]/25 pt-4">
                  <p className="font-handwriting text-2xl font-bold text-[#f29d38]">
                    — Dr. Wallace Breen
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {!accidenteMicroondas ? (
                      <button
                        type="button"
                        onClick={tocarMicroondas}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#f29d38]/55 bg-[#18262d]/90 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#fbd58b] uppercase transition hover:border-[#f29d38] hover:bg-[#24363f]"
                      >
                        <span aria-hidden="true">🍲</span>
                        <span>
                          {clicsMicroondas === 0
                            ? "Calentar guiso en el microondas"
                            : `Microondas (${clicsMicroondas}/3)`}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={limpiarMicroondas}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3cd096]/60 bg-[#102d25]/90 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#8ef5c8] uppercase transition hover:bg-[#174135]"
                      >
                        <span aria-hidden="true">🧹</span>
                        <span>Limpiar microondas (restaurar 365)</span>
                      </button>
                    )}

                    <span className="rounded-lg border border-[#3cd096]/45 bg-[#102d25]/90 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#8ef5c8] uppercase">
                      AUTORIZADO · NIVEL NAVIDAD
                    </span>
                  </div>
                </div>

                {/* Estados del Easter egg del microondas */}
                {clicsMicroondas === 1 && (
                  <p
                    role="status"
                    className="mt-3 rounded-xl border border-[#f29d38]/40 bg-[#231d12]/85 px-3.5 py-2 font-mono text-xs text-[#f9d99a]"
                  >
                    🍲 Calentando el guiso del Dr. Magnusson... (1/3) — Mejor no
                    volver a apretar el botón.
                  </p>
                )}

                {clicsMicroondas === 2 && (
                  <p
                    role="status"
                    className="mt-3 rounded-xl border border-[#f29d38]/75 bg-[#331f0f]/90 px-3.5 py-2 font-mono text-xs font-semibold text-[#ffd180]"
                  >
                    ⚠️ El guiso está burbujeando peligrosamente... (2/3) — ¡Última
                    advertencia del Departamento de Seguridad!
                  </p>
                )}

                {accidenteMicroondas && (
                  <div
                    role="alert"
                    className="mt-3 rounded-xl border border-[#ff5a5f]/70 bg-[#481118]/92 px-4 py-3 text-xs leading-relaxed text-[#ffe4e6]"
                  >
                    <p className="font-mono font-bold tracking-wider text-[#ff9aa0] uppercase">
                      💥 INCIDENTE EN SALA DE DESCANSO · SECTOR C
                    </p>
                    <p className="mt-1">
                      ¡Explotaste el guiso navideño del Dr. Magnusson! El
                      contador oficial volvió a{" "}
                      <strong className="text-[#ffd28a]">
                        0 días sin accidentes
                      </strong>
                      . El Dr. Wallace Breen está decepcionado, pero Santa
                      todavía acepta tu carta abajo.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Invitación a deslizar hacia abajo */}
        <div className="pb-2 text-center">
          <a
            href="#correspondencia-santa"
            className="inline-flex items-center gap-3 rounded-full border border-[#f29d38]/80 bg-[#8c1922]/95 px-6 py-3 text-sm font-semibold text-[#fdf8ec] shadow-[0_8px_24px_rgba(6,12,16,0.65)] backdrop-blur-xs transition hover:bg-[#a81f2a] focus:ring-2 focus:ring-[#f29d38] focus:ring-offset-2 focus:ring-offset-[#0c1419] focus:outline-none sm:text-base"
          >
            <span>Desliza hacia abajo para escribir tu carta a Santa</span>
            <span
              aria-hidden="true"
              className="inline-block animate-bounce text-lg leading-none text-[#f29d38]"
            >
              ↓
            </span>
          </a>
          <p className="mt-2 font-mono text-[11px] tracking-widest text-[#cde4eb]/85 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
            Terminal Postal Habilitado · Sector C
          </p>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECCIÓN INFERIOR: FORMULARIO Y BUZÓN NAVIDEÑO             */}
      {/* ========================================================= */}
      <div
        id="correspondencia-santa"
        className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14"
      >
        {/* Encabezado de la sección de correspondencia */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#57b5cb]/50 bg-[#0d181f]/88 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#dff4f9] uppercase shadow-lg backdrop-blur-md sm:text-xs">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d96b16] text-xs font-bold text-[#0c1419]"
            >
              λ
            </span>
            <span>Beneficio Navideño para Empleados · Polo Norte</span>
            <span aria-hidden="true" className="text-[#f29d38]">
              ❄
            </span>
          </div>

          <h2 className="font-serif text-3xl font-bold tracking-tight text-[#f7fbfc] drop-shadow-[0_3px_14px_rgba(4,10,14,0.85)] sm:text-4xl">
            La Correspondencia de Santa
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto mt-3 flex items-center justify-center gap-3"
          >
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#57b5cb]" />
            <span className="font-mono text-xs font-bold tracking-widest text-[#f29d38] drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
              RECEPCIÓN SECTOR C · ENLACE POLO NORTE
            </span>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#57b5cb]" />
          </div>

          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#d9edf2] drop-shadow-[0_2px_10px_rgba(4,10,14,0.9)]">
            Completa tu solicitud navideña oficial en el terminal de recepción y
            recibe al instante una postal manuscrita firmada por Santa Claus.
          </p>
        </header>

        {/* Contenido principal en dos paneles consola */}
        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panel Izquierdo: Terminal de Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="bm-console overflow-hidden rounded-3xl lg:col-span-5"
          >
            <div className="bm-festive-stripe h-1.5 w-full" aria-hidden="true" />
            <div className="flex items-center justify-between border-b border-[#57b5cb]/20 bg-[#0a1318]/90 px-5 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-[#b7dce6] uppercase sm:px-7">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#f29d38] shadow-[0_0_8px_#f29d38]" />
                Terminal de Empleados · Sector C
              </span>
              <span className="text-[#f29d38]">BM-NP // 01</span>
            </div>

            <div className="p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-[#57b5cb]/20 pb-4">
                <div>
                  <h3
                    id="titulo-formulario"
                    className="font-serif text-2xl font-bold text-[#fdf8ec]"
                  >
                    Escribe tu carta
                  </h3>
                  <p className="mt-0.5 text-sm text-[#a6cad4]">
                    Envío prioritario cortesía de la Administración.
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#f29d38]/50 bg-[#8c1922] text-xl text-[#fdf8ec] shadow-sm"
                >
                  ✉️
                </span>
              </div>

              <form onSubmit={manejarEnvio} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#e6f4f7]"
                  >
                    <span className="font-mono text-xs text-[#57b5cb]">
                      01 //
                    </span>
                    <span>Nombre del empleado (o visitante)</span>
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="given-name"
                    placeholder="Ej. Gordon Freeman, Barney, Sofía..."
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (error) setError(null);
                    }}
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#57b5cb]/35 bg-[#091217]/90 px-4 py-2.5 text-base text-[#f4fafb] placeholder:text-[#7399a5] transition focus:border-[#f29d38] focus:ring-2 focus:ring-[#f29d38]/35 focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#e6f4f7]"
                  >
                    <span className="font-mono text-xs text-[#57b5cb]">
                      02 //
                    </span>
                    <span>Sector asignado o ciudad</span>
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="address-level2"
                    placeholder="Ej. Sector C · Materiales Anómalos, Buenos Aires..."
                    value={ciudad}
                    onChange={(e) => {
                      setCiudad(e.target.value);
                      if (error) setError(null);
                    }}
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#57b5cb]/35 bg-[#091217]/90 px-4 py-2.5 text-base text-[#f4fafb] placeholder:text-[#7399a5] transition focus:border-[#f29d38] focus:ring-2 focus:ring-[#f29d38]/35 focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="carta"
                      className="flex items-center gap-2 text-sm font-semibold text-[#e6f4f7]"
                    >
                      <span className="font-mono text-xs text-[#57b5cb]">
                        03 //
                      </span>
                      <span>Tu carta navideña para Santa</span>
                    </label>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        cercaDelLimite ? "text-[#ff858d]" : "text-[#f29d38]"
                      }`}
                    >
                      {caracteresUsados} / {MAX_LARGO_CARTA}
                    </span>
                  </div>

                  {/* Chips de sugerencias rápidas */}
                  <div className="mb-2.5">
                    <p className="mb-1.5 font-mono text-[11px] font-medium tracking-wide text-[#9cc2ce] uppercase">
                      Pedidos frecuentes del personal:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                        <button
                          key={sugerencia.etiqueta}
                          type="button"
                          disabled={enviando}
                          onClick={() => aplicarSugerencia(sugerencia.texto)}
                          className="cursor-pointer rounded-full border border-[#2f8c6c]/55 bg-[#12382c]/85 px-3 py-1 text-xs font-semibold text-[#dcf7eb] transition hover:border-[#f29d38] hover:bg-[#195140] hover:text-[#fff6e0] focus:ring-2 focus:ring-[#f29d38]/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          + {sugerencia.etiqueta}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    id="carta"
                    name="carta"
                    required
                    rows={5}
                    maxLength={MAX_LARGO_CARTA}
                    placeholder="Querido Santa, después de un año tan productivo en Black Mesa quería contarte que..."
                    value={carta}
                    onChange={(e) => {
                      setCarta(e.target.value);
                      if (error) setError(null);
                    }}
                    disabled={enviando}
                    className="w-full resize-y rounded-xl border border-[#57b5cb]/35 bg-[#091217]/90 px-4 py-3 text-base leading-relaxed text-[#f4fafb] placeholder:text-[#7399a5] transition focus:border-[#f29d38] focus:ring-2 focus:ring-[#f29d38]/35 focus:outline-none disabled:opacity-60"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#e0525c]/60 bg-[#4c1218]/90 px-4 py-3 text-sm font-semibold text-[#ffe5e7]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#f29d38]/80 bg-[#8c1922] px-5 py-3.5 text-base font-semibold text-[#fdf8ec] shadow-[0_6px_20px_rgba(140,25,34,0.45)] transition hover:bg-[#a61f2a] focus:ring-2 focus:ring-[#f29d38] focus:ring-offset-2 focus:ring-offset-[#0d181e] focus:outline-none disabled:cursor-not-allowed disabled:opacity-65"
                >
                  <span aria-hidden="true">{enviando ? "🛷" : "🎄"}</span>
                  <span>
                    {enviando
                      ? "Transmitiendo al Polo Norte..."
                      : "Enviar carta al Polo Norte"}
                  </span>
                </button>
              </form>
            </div>
          </section>

          {/* Panel Derecho: Consola del Buzón Postal Navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="bm-console overflow-hidden rounded-3xl lg:col-span-7"
          >
            <div className="bm-festive-stripe h-1.5 w-full" aria-hidden="true" />
            <div className="flex items-center justify-between border-b border-[#57b5cb]/20 bg-[#0a1318]/90 px-5 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-[#b7dce6] uppercase sm:px-7">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#3cd096] shadow-[0_0_8px_#3cd096]" />
                North Pole Radar · Buzón de Recepción
              </span>
              <span className="text-[#57b5cb]">ENLACE ACTIVO · λ</span>
            </div>

            <div className="p-5 sm:p-7">
              {/* Barra del buzón con pestañas */}
              <div className="mb-5 flex flex-col gap-3 border-b border-[#57b5cb]/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#57b5cb]/45 bg-[#123d30] text-lg text-[#fdf8ec] shadow-xs"
                  >
                    📮
                  </span>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#fdf8ec]">
                      Buzón Navideño
                    </h3>
                    <p className="text-xs font-medium text-[#a6cad4]">
                      Correspondencia oficial Black Mesa · Polo Norte
                    </p>
                  </div>
                </div>

                <div
                  role="tablist"
                  aria-label="Secciones del buzón"
                  className="inline-grid grid-cols-2 rounded-xl border border-[#57b5cb]/30 bg-[#081015] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestana === "postal"}
                    onClick={() => cambiarPestana("postal")}
                    className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      pestana === "postal"
                        ? "bg-[#8c1922] text-[#fdf8ec] shadow-xs"
                        : "text-[#b6d7e0] hover:text-[#fdf8ec]"
                    }`}
                  >
                    Postal de Santa
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestana === "recientes"}
                    onClick={() => cambiarPestana("recientes")}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      pestana === "recientes"
                        ? "bg-[#165440] text-[#fdf8ec] shadow-xs"
                        : "text-[#b6d7e0] hover:text-[#fdf8ec]"
                    }`}
                  >
                    <span>Cartas recientes</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-xs tabular-nums ${
                        pestana === "recientes"
                          ? "bg-[#f29d38]/30 text-[#fff3d1]"
                          : "bg-[#57b5cb]/20 text-[#9ad9e8]"
                      }`}
                    >
                      {cartasRecientes.length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Contenido de la pestaña "Postal de Santa" */}
              {pestana === "postal" && (
                <div role="tabpanel" aria-label="Postal de Santa">
                  {enviando ? (
                    <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#57b5cb]/45 bg-[#091217]/80 px-6 py-12 text-center">
                      <div
                        aria-hidden="true"
                        className="mb-4 flex h-16 w-16 animate-bounce items-center justify-center rounded-full border-2 border-[#f29d38]/75 bg-[#142630] text-3xl shadow-[0_0_24px_rgba(87,181,203,0.28)]"
                      >
                        🧝
                      </div>
                      <p className="font-serif text-xl font-bold text-[#fdf8ec]">
                        Los elfos están entregando tu carta...
                      </p>
                      <p className="mt-2 max-w-sm text-sm text-[#b4d5df]">
                        El radar del Polo Norte la está recibiendo desde la
                        recepción de Black Mesa mientras Rodolfo calibra el
                        trineo.
                      </p>
                      <p className="mt-4 rounded-full border border-[#3cd096]/45 bg-[#102d25] px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#7ef2c2] uppercase">
                        NORTH POLE RADAR · RESONANCIA 0%
                      </p>
                    </div>
                  ) : postalActiva ? (
                    <div className="postcard-shadow">
                      <article className="postcard-stamp-y">
                        <div className="postcard-stamp-x p-3.5 sm:p-4">
                          <div className="postcard-paper border border-[#1f6c7e]/45 p-5 sm:p-7">
                            {/* Cabecera de la postal */}
                            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#1f6c7e]/35 pb-4">
                              <div>
                                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#175564] uppercase">
                                  FORM BM-NP-25 · POSTAL OFICIAL POLO NORTE
                                </p>
                                <p className="mt-1.5 font-serif text-lg font-bold text-[#1a2328]">
                                  Para: {postalActiva.nombre}
                                </p>
                                <p className="text-sm font-medium text-[#445760]">
                                  Destino: {postalActiva.ciudad}
                                </p>
                              </div>

                              <div className="flex items-center gap-3">
                                {/* Matasellos circular */}
                                <div className="hidden h-16 w-16 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-[#1b5c6e]/70 bg-[#faf4e6]/80 p-1 text-center font-mono text-[#175564] sm:flex">
                                  <span className="text-[8px] font-bold tracking-wider uppercase">
                                    BM · POLO N.
                                  </span>
                                  <span className="my-0.5 h-px w-10 bg-[#1b5c6e]/45" />
                                  <span className="text-[8px] font-semibold leading-tight">
                                    {formatearFecha(postalActiva.createdAt)}
                                  </span>
                                </div>

                                {/* Estampilla Lambda navideña */}
                                <div className="flex h-[76px] w-[64px] flex-col items-center justify-center border-2 border-dotted border-[#f29d38] bg-[#8c1922] p-1 text-center shadow-xs outline outline-2 outline-offset-2 outline-[#faf4e6]">
                                  <span
                                    aria-hidden="true"
                                    className="font-mono text-2xl leading-none font-bold text-[#f29d38]"
                                  >
                                    λ
                                  </span>
                                  <span className="mt-1 text-[8px] font-bold tracking-wider text-[#fdf8ec] uppercase">
                                    Polo Norte
                                  </span>
                                  <span className="font-mono text-[7px] font-semibold text-[#f29d38]">
                                    SECTOR C
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Cuerpo manuscrito de la respuesta de Santa */}
                            <div className="font-handwriting text-[22px] leading-[2rem] font-medium whitespace-pre-line text-[#1a2328] sm:text-[25px] sm:leading-[2rem]">
                              {postalActiva.respuesta.replace(
                                /\n+Santa Claus(?:,\s*(?:Polo Norte|North Pole))?\.?\s*$/i,
                                ""
                              )}
                            </div>

                            {/* Firma manuscrita oficial + sello de lacre Lambda */}
                            <div className="mt-5 flex items-end justify-between gap-4 border-t border-dashed border-[#1f6c7e]/40 pt-4">
                              <div
                                aria-hidden="true"
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#f29d38]/85 bg-[#8c1922] font-mono text-xl font-bold text-[#fdf8ec] shadow-sm"
                                title="Sello de lacre Black Mesa · Polo Norte"
                              >
                                λ
                              </div>
                              <div className="text-right">
                                <p className="font-handwriting text-2xl leading-tight font-bold text-[#8c1922] sm:text-3xl">
                                  Santa Claus, Polo Norte
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] font-semibold tracking-widest text-[#175564] uppercase">
                                  Black Mesa · División Festiva
                                </p>
                              </div>
                            </div>

                            {/* Pie de postal con referencia de la carta original (solo si está disponible) */}
                            {postalActiva.carta && (
                              <div className="mt-5 rounded-lg border border-[#1f6c7e]/30 bg-[#eef5f6]/90 p-3.5">
                                <p className="font-mono text-[10px] font-bold tracking-wider text-[#164b38] uppercase">
                                  Copia de transmisión · Recepción Sector C:
                                </p>
                                <p className="mt-1 text-sm italic leading-relaxed text-[#2d3e46]">
                                  &ldquo;{postalActiva.carta}&rdquo;
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    </div>
                  ) : (
                    <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#57b5cb]/35 bg-[#091217]/70 px-6 py-12 text-center">
                      <div
                        aria-hidden="true"
                        className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f29d38]/60 bg-[#12222b] font-mono text-2xl font-bold text-[#f29d38] shadow-[0_0_20px_rgba(87,181,203,0.18)]"
                      >
                        λ
                      </div>
                      <h4 className="font-serif text-xl font-bold text-[#fdf8ec]">
                        Tu postal de Santa aparecerá aquí
                      </h4>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#aacbd5]">
                        Completa el terminal con tu nombre, tu sector o ciudad y
                        tus deseos navideños. En cuanto transmitas tu carta,
                        recibirás una postal manuscrita directa desde el Polo
                        Norte.
                      </p>
                      <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#57b5cb]/30 bg-[#0f2029] px-3 py-1 font-mono text-[11px] text-[#7ed1e3]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3cd096]" />
                        ESPERANDO TRANSMISIÓN · HAPPY HOLIDAYS
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Contenido de la pestaña "Cartas recientes" */}
              {pestana === "recientes" && (
                <div role="tabpanel" aria-label="Cartas recientes">
                  {cargandoRecientes ? (
                    <div className="flex min-h-[300px] items-center justify-center font-mono text-xs tracking-wider text-[#9cc2ce] uppercase">
                      Consultando registros de recepción...
                    </div>
                  ) : errorRecientes ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e0525c]/45 bg-[#2a1115]/70 px-6 py-10 text-center">
                      <p className="text-sm font-semibold text-[#ffd8db]">
                        {errorRecientes}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCargandoRecientes(true);
                          void cargarCartasRecientes();
                        }}
                        className="mt-4 cursor-pointer rounded-lg border border-[#f29d38]/60 bg-[#1a2830] px-4 py-2 font-mono text-xs font-semibold text-[#fdf8ec] uppercase transition hover:border-[#f29d38]"
                      >
                        Reintentar
                      </button>
                    </div>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#57b5cb]/35 bg-[#091217]/70 px-6 py-10 text-center">
                      <span aria-hidden="true" className="mb-3 text-4xl">
                        ❄️
                      </span>
                      <h4 className="font-serif text-lg font-bold text-[#fdf8ec]">
                        Todavía no hay cartas en el buzón
                      </h4>
                      <p className="mt-1.5 max-w-sm text-sm text-[#aacbd5]">
                        Sé la primera persona del complejo en transmitir una
                        carta a Santa e inaugura la correspondencia navideña.
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
                      {cartasRecientes.map((item) => {
                        const seleccionada = postalActiva?.id === item.id;
                        return (
                          <li
                            key={item.id}
                            className={`rounded-2xl border p-4 transition ${
                              seleccionada
                                ? "border-[#f29d38]/75 bg-[#152832]/95"
                                : "border-[#57b5cb]/28 bg-[#0b161c]/88 hover:border-[#57b5cb]/65"
                            }`}
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-serif text-base font-bold text-[#fdf8ec]">
                                  {item.nombre}
                                </span>
                                <span className="rounded-full border border-[#57b5cb]/40 bg-[#12303c] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#9ee0ef]">
                                  {item.ciudad}
                                </span>
                              </div>
                              <time
                                dateTime={item.createdAt}
                                className="font-mono text-[11px] font-medium text-[#8fb4c0]"
                              >
                                {formatearFecha(item.createdAt)}
                              </time>
                            </div>

                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#d3e6ec]">
                              {item.respuesta}
                            </p>

                            <div className="mt-3 flex justify-end">
                              <button
                                type="button"
                                onClick={() => abrirPostalDesdeRecientes(item)}
                                className="cursor-pointer font-mono text-xs font-bold text-[#f29d38] underline-offset-4 transition hover:text-[#ffd28a] hover:underline"
                              >
                                Ver postal de Santa →
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-10 flex flex-col items-center gap-3 text-center">
          <a
            href="#inicio"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#57b5cb]/35 bg-[#0b151b]/80 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#bfe2ec] uppercase backdrop-blur-xs transition hover:border-[#f29d38] hover:text-[#fdf8ec]"
          >
            <span aria-hidden="true">↑</span>
            <span>Volver al comunicado de la Administración</span>
          </a>
          <p className="font-mono text-[11px] font-medium tracking-wide text-[#cde4eb]/95 drop-shadow-[0_2px_6px_rgba(4,10,14,0.9)]">
            BLACK MESA RESEARCH FACILITY · {diasSinAccidentes} DÍAS SIN
            ACCIDENTES · DIVISIÓN POLO NORTE · LISTO PARA GOOGLE CLOUD RUN
          </p>
        </footer>
      </div>
    </div>
  );
}
