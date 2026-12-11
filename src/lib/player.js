"use client";
/* Shared generative-audio player engine.
 *
 * Playback STATE lives in the store (npIndex / npPlaying / npElapsed) and
 * is consumed by both the Music app and the Control Center Now Playing
 * tile. This module is the only place that turns that state into sound:
 * it subscribes to the store, starts/stops the WebAudio note loop when
 * npPlaying flips, and runs the position ticker that advances npElapsed
 * (auto-stepping to the next track at the end, like the Music app's old
 * local timer did).
 *
 * Because the engine lives outside any component, playback can start from
 * Control Center before the Music window has ever been opened, and keeps
 * going when the Music window closes — real macOS behaviour. The note
 * loop itself is the Music app's original generative pattern, unchanged:
 * it is track-independent, so track changes never touch the engine, only
 * play/pause does. ensurePlayer() is called once from Desktop on mount. */
import { useStore } from "@/store/useStore";
import { TRACKS } from "@/constants/data";

const trackSecs = (i) => {
  const t = TRACKS[i % TRACKS.length];
  const [m, s] = String(t.dur).split(":").map(Number);
  return (m || 0) * 60 + (s || 0);
};

let inited = false;
let ctx = null;
let noteTimer = null;
let tickTimer = null;

function startAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  stopAudio();
  ctx = new AC();
  const scale = [261.6, 293.7, 329.6, 392, 440, 523.3];
  let step = 0;
  noteTimer = setInterval(() => {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = scale[step % scale.length];
    o.type = "sine";
    g.gain.setValueAtTime(0.1, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.5);
    step++;
  }, 320);
}

function stopAudio() {
  clearInterval(noteTimer);
  noteTimer = null;
  if (ctx) {
    ctx.close().catch(() => {});
    ctx = null;
  }
}

/* Position ticker: +0.5s every 500ms while playing; reaching the track's
   duration steps to the next track (npStep resets the position to 0). */
function startTicker() {
  stopTicker();
  tickTimer = setInterval(() => {
    const st = useStore.getState();
    if (!st.npPlaying) return;
    const next = st.npElapsed + 0.5;
    if (next >= trackSecs(st.npIndex)) st.npStep(1);
    else st.set({ npElapsed: next });
  }, 500);
}

function stopTicker() {
  clearInterval(tickTimer);
  tickTimer = null;
}

export function ensurePlayer() {
  if (inited || typeof window === "undefined") return;
  inited = true;
  useStore.subscribe((state, prev) => {
    if (state.npPlaying === prev.npPlaying) return;
    if (state.npPlaying) {
      startAudio();
      startTicker();
    } else {
      stopAudio();
      stopTicker();
    }
  });
}
