"use client";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  options: {
    freq: number;
    endFreq?: number;
    type?: OscillatorType;
    startTime: number;
    duration: number;
    gain: number;
  }
) {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = options.type ?? "sine";
  osc.frequency.setValueAtTime(options.freq, options.startTime);
  if (options.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.endFreq),
      options.startTime + options.duration
    );
  }

  gainNode.gain.setValueAtTime(0.0001, options.startTime);
  gainNode.gain.linearRampToValueAtTime(options.gain, options.startTime + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(
    0.0001,
    options.startTime + options.duration
  );

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.02);
}

/** Clic corto estilo terminal / traje HEV */
export function reproducirClickHEV() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, {
    freq: 920,
    endFreq: 680,
    type: "triangle",
    startTime: now,
    duration: 0.055,
    gain: 0.06,
  });
}

/** Activación de audio (saludo corto de sistema Black Mesa) */
export function reproducirActivacionSistema() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, {
    freq: 523.25,
    type: "triangle",
    startTime: now,
    duration: 0.08,
    gain: 0.06,
  });
  playTone(ctx, {
    freq: 783.99,
    type: "triangle",
    startTime: now + 0.07,
    duration: 0.12,
    gain: 0.065,
  });
}

/** Tono de despacho del Sistema de Tránsito al enviar la carta */
export function reproducirEnvioCarta() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notas = [440, 554.37, 659.25];
  notas.forEach((freq, i) => {
    playTone(ctx, {
      freq,
      type: "triangle",
      startTime: now + i * 0.075,
      duration: 0.11,
      gain: 0.065,
    });
  });
}

/** Campanilla festiva cálida al recibir la postal de Santa */
export function reproducirPostalRecibida() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const acorde = [523.25, 659.25, 783.99, 1046.5];
  acorde.forEach((freq, i) => {
    playTone(ctx, {
      freq,
      type: "sine",
      startTime: now + i * 0.085,
      duration: 0.36,
      gain: 0.06,
    });
  });
}

/** Pip del teclado del microondas del Sector C (sube de tono en el 2do intento) */
export function reproducirPipMicroondas(intento: number) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const baseFreq = intento >= 2 ? 1480 : 1180;
  playTone(ctx, {
    freq: baseFreq,
    type: "square",
    startTime: now,
    duration: 0.08,
    gain: 0.04,
  });
  if (intento >= 2) {
    playTone(ctx, {
      freq: baseFreq + 180,
      type: "square",
      startTime: now + 0.1,
      duration: 0.08,
      gain: 0.04,
    });
  }
}

/** Explosión cómica del guiso + doble alerta HEV */
export function reproducirExplosionMicroondas() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Golpe grave corto (guiso explotando)
  playTone(ctx, {
    freq: 170,
    endFreq: 38,
    type: "sawtooth",
    startTime: now,
    duration: 0.28,
    gain: 0.11,
  });

  // Ruido blanco filtrado breve para efecto "splat/pop"
  const bufferSize = Math.floor(ctx.sampleRate * 0.22);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.09, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // Doble alerta HEV retro
  playTone(ctx, {
    freq: 880,
    type: "square",
    startTime: now + 0.26,
    duration: 0.11,
    gain: 0.045,
  });
  playTone(ctx, {
    freq: 620,
    type: "square",
    startTime: now + 0.4,
    duration: 0.15,
    gain: 0.045,
  });
}

// ============================================================================
// Música navideña ambiental suave (cajita musical / celesta · dominio público)
// ============================================================================

interface NotaMelodia {
  freq: number | null; // null = silencio
  beats: number;
  bass?: number;
}

const N = {
  C3: 130.81,
  D3: 146.83,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
} as const;

const MELODIA_NAVIDENA: NotaMelodia[] = [
  // "We Wish You a Merry Christmas" (en Do mayor)
  { freq: N.G4, beats: 1 },
  { freq: N.C5, beats: 1, bass: N.C3 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.B4, beats: 0.5 },
  { freq: N.A4, beats: 1, bass: N.F3 },
  { freq: N.A4, beats: 1 },

  { freq: N.A4, beats: 1 },
  { freq: N.D5, beats: 1, bass: N.D3 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.B4, beats: 1, bass: N.G3 },
  { freq: N.G4, beats: 1 },

  { freq: N.G4, beats: 1 },
  { freq: N.E5, beats: 1, bass: N.C3 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 1, bass: N.A3 },
  { freq: N.A4, beats: 1 },

  { freq: N.G4, beats: 0.5, bass: N.F3 },
  { freq: N.G4, beats: 0.5 },
  { freq: N.A4, beats: 1 },
  { freq: N.D5, beats: 1, bass: N.G3 },
  { freq: N.B4, beats: 1 },
  { freq: N.C5, beats: 2.2, bass: N.C3 },
  { freq: null, beats: 1.3 },

  // "Jingle Bells" (estribillo suave)
  { freq: N.E5, beats: 1, bass: N.C3 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2 },
  { freq: N.E5, beats: 1, bass: N.C3 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2 },
  { freq: N.E5, beats: 1, bass: N.C3 },
  { freq: N.G5, beats: 1 },
  { freq: N.C5, beats: 1.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 3, bass: N.C3 },
  { freq: null, beats: 1 },

  { freq: N.F5, beats: 1, bass: N.F3 },
  { freq: N.F5, beats: 1 },
  { freq: N.F5, beats: 1.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.F5, beats: 1, bass: N.C3 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.G5, beats: 1, bass: N.G3 },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 3, bass: N.C3 },
  { freq: null, beats: 2 },
];

const BEAT_MS = 480; // Tempo tranquilo y cálido (~125 BPM suaves)

let musicaTimer: number | null = null;
let musicaActiva = false;
let indiceNota = 0;
let musicaMasterGain: GainNode | null = null;
let esperandoDesbloqueo = false;

function limpiarDesbloqueo() {
  if (!esperandoDesbloqueo || typeof window === "undefined") return;
  esperandoDesbloqueo = false;
  window.removeEventListener("pointerdown", desbloquearYComenzar, true);
  window.removeEventListener("keydown", desbloquearYComenzar, true);
  window.removeEventListener("touchstart", desbloquearYComenzar, true);
}

function arrancarSecuenciaSiCorresponde(ctx: AudioContext) {
  if (!musicaActiva || !musicaMasterGain) return;
  if (ctx.state !== "running") return;

  limpiarDesbloqueo();

  const now = ctx.currentTime;
  musicaMasterGain.gain.cancelScheduledValues(now);
  musicaMasterGain.gain.setValueAtTime(0.0001, now);
  musicaMasterGain.gain.linearRampToValueAtTime(1, now + 0.45);

  if (musicaTimer === null) {
    programarSiguienteNota();
  }
}

function desbloquearYComenzar() {
  if (!musicaActiva) {
    limpiarDesbloqueo();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) return;

  ctx
    .resume()
    .then(() => {
      arrancarSecuenciaSiCorresponde(ctx);
    })
    .catch(() => {});
}

function registrarDesbloqueo() {
  if (esperandoDesbloqueo || typeof window === "undefined") return;
  esperandoDesbloqueo = true;
  window.addEventListener("pointerdown", desbloquearYComenzar, true);
  window.addEventListener("keydown", desbloquearYComenzar, true);
  window.addEventListener("touchstart", desbloquearYComenzar, true);
}

function tocarNotaCajitaMusical(
  ctx: AudioContext,
  master: GainNode,
  nota: NotaMelodia
) {
  const now = ctx.currentTime;
  const duracionSeg = Math.max(0.28, (nota.beats * BEAT_MS) / 1000);

  if (nota.freq) {
    // Tono principal de celesta / cajita musical
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(nota.freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.032, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duracionSeg * 1.15);

    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + duracionSeg * 1.2);

    // Armónico cristalino muy leve (octava superior)
    const shimmer = ctx.createOscillator();
    const shimmerEnv = ctx.createGain();
    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(nota.freq * 2, now);

    shimmerEnv.gain.setValueAtTime(0.0001, now);
    shimmerEnv.gain.linearRampToValueAtTime(0.006, now + 0.012);
    shimmerEnv.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.min(0.35, duracionSeg * 0.7)
    );

    shimmer.connect(shimmerEnv);
    shimmerEnv.connect(master);
    shimmer.start(now);
    shimmer.stop(now + Math.min(0.4, duracionSeg * 0.75));
  }

  // Acompañamiento grave cálido y suave
  if (nota.bass) {
    const bassOsc = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassEnv = ctx.createGain();

    bassOsc.type = "triangle";
    bassOsc.frequency.setValueAtTime(nota.bass, now);

    bassFilter.type = "lowpass";
    bassFilter.frequency.setValueAtTime(520, now);

    const bassDur = Math.max(0.7, duracionSeg * 1.6);
    bassEnv.gain.setValueAtTime(0.0001, now);
    bassEnv.gain.linearRampToValueAtTime(0.018, now + 0.06);
    bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + bassDur);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassEnv);
    bassEnv.connect(master);

    bassOsc.start(now);
    bassOsc.stop(now + bassDur + 0.05);
  }
}

function programarSiguienteNota() {
  if (!musicaActiva) return;
  const ctx = getAudioContext();
  if (!ctx || !musicaMasterGain || ctx.state !== "running") return;

  const nota = MELODIA_NAVIDENA[indiceNota];
  indiceNota = (indiceNota + 1) % MELODIA_NAVIDENA.length;

  tocarNotaCajitaMusical(ctx, musicaMasterGain, nota);

  musicaTimer = window.setTimeout(
    programarSiguienteNota,
    Math.round(nota.beats * BEAT_MS)
  );
}

/**
 * Inicia la melodía navideña suave en bucle.
 * Si el navegador bloquea el autoplay inicial, la desbloquea automáticamente
 * en la primera interacción del usuario (clic, toque o tecla).
 */
export function iniciarMusicaNavidena() {
  const ctx = getAudioContext();
  if (!ctx || musicaActiva) return;

  if (!musicaMasterGain) {
    musicaMasterGain = ctx.createGain();
    musicaMasterGain.connect(ctx.destination);
  }

  musicaActiva = true;

  if (ctx.state === "running") {
    arrancarSecuenciaSiCorresponde(ctx);
  } else {
    registrarDesbloqueo();
    ctx
      .resume()
      .then(() => {
        arrancarSecuenciaSiCorresponde(ctx);
      })
      .catch(() => {});
  }
}

/** Detiene la melodía navideña con desvanecimiento suave */
export function detenerMusicaNavidena() {
  musicaActiva = false;
  limpiarDesbloqueo();
  if (musicaTimer !== null) {
    window.clearTimeout(musicaTimer);
    musicaTimer = null;
  }
  if (audioCtx && musicaMasterGain) {
    const now = audioCtx.currentTime;
    musicaMasterGain.gain.cancelScheduledValues(now);
    musicaMasterGain.gain.setValueAtTime(musicaMasterGain.gain.value, now);
    musicaMasterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
  }
}
