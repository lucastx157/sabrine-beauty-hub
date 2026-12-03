/**
 * Sons curtos gerados no próprio navegador (sem arquivos de áudio).
 * Tons suaves e ascendentes dão sensação de recompensa a cada toque.
 * A cliente pode desligar; a escolha fica salva no aparelho.
 */
const MUTE_KEY = "sb_sound_off";
let ctx: AudioContext | null = null;

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) !== "1";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    if (on) localStorage.removeItem(MUTE_KEY);
    else localStorage.setItem(MUTE_KEY, "1");
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundOn()) return null;
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  start: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** Toque leve: escolher dia, serviço, abrir algo. */
export function playTap() {
  tone(880, 0, 0.09, 0.06);
  tone(1320, 0.03, 0.12, 0.04);
}

/** Seleção confirmada: escolher horário. */
export function playSelect() {
  tone(659.25, 0, 0.14, 0.07);
  tone(987.77, 0.07, 0.2, 0.06);
}

/** Recompensa: conclusão (agendamento enviado, nome salvo). Arpejo maior ascendente. */
export function playSuccess() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.35, 0.07, "triangle"));
  tone(2093, 0.34, 0.5, 0.025);
}

/** Abertura tecnológica da assistente: varredura suave + brilho. */
export function playBoot() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(880, t + 0.45);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.05, t + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.6);
  tone(1318.5, 0.42, 0.4, 0.035);
  tone(1760, 0.5, 0.5, 0.025);
}
