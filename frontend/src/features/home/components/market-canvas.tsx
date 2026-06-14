// Lebendiger Börsen-Hintergrund für die Startseite (ein fixes Canvas).
// Jede Sektion besitzt eine "Szene"; die aktive Szene wird eingeblendet, die
// übrigen ausgeblendet (gewichteter Crossfade, keine harten Schnitte). Die
// Szenen erzeugen fortlaufend prozedurale, live-anmutende Marktdaten.
//
// Farben werden bewusst NICHT fest verdrahtet, sondern aus den Design-Tokens
// (CSS-Variablen) gelesen — so bleibt der Hintergrund im Smaragd/Gold-Theme.

import { useEffect, useRef } from "react";

type RGB = [number, number, number];

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Liest eine CSS-Variable und wandelt #rrggbb / #rgb in [r,g,b] um. */
function readRgb(name: string, fallback: RGB): RGB {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const h = raw.replace("#", "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(h)) return fallback;
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// Glattes Pseudo-Rauschen über summierte Sinus-Wellen (deterministisch, günstig).
function noise(seed: number, x: number): number {
  return (
    Math.sin(x * 1.0 + seed * 1.3) * 0.5 +
    Math.sin(x * 2.3 + seed * 2.1) * 0.28 +
    Math.sin(x * 4.7 + seed * 0.7) * 0.16 +
    Math.sin(x * 9.1 + seed * 3.3) * 0.08
  );
}

interface Pal {
  grid: RGB;
  up: RGB;
  down: RGB;
  ink: RGB;
  soft: RGB;
  accent: RGB;
}

interface Candle {
  o: number;
  c: number;
  h: number;
  l: number;
}

function makeSeries(n: number, seed: number, vol: number): number[] {
  const a: number[] = [];
  let v = 0.5;
  for (let i = 0; i < n; i++) {
    v = clamp(v + noise(seed, i * 0.6) * vol, 0.06, 0.94);
    a.push(v);
  }
  return a;
}
function makeCandles(n: number, seed: number): Candle[] {
  const arr: Candle[] = [];
  let p = 0.5;
  for (let i = 0; i < n; i++) {
    const drift = noise(seed, i * 0.5) * 0.05;
    const o = p;
    const c = clamp(o + drift, 0.08, 0.92);
    const hi = Math.min(0.96, Math.max(o, c) + Math.abs(noise(seed + 5, i)) * 0.05 + 0.01);
    const lo = Math.max(0.04, Math.min(o, c) - Math.abs(noise(seed + 9, i)) * 0.05 - 0.01);
    arr.push({ o, c, h: hi, l: lo });
    p = c;
  }
  return arr;
}

/** Fortlaufende Szenen-Daten (einmal erzeugt, über die Zeit moduliert). */
function makeData() {
  return {
    area: { phase: 0, fan: [makeSeries(160, 1.1, 0.07), makeSeries(160, 4.3, 0.05), makeSeries(160, 7.7, 0.09)] },
    step: { phase: 0, steps: [0.18, 0.18, 0.36, 0.36, 0.36, 0.55, 0.55, 0.72, 0.72, 0.72, 0.86] },
    bars: { phase: 0, bars: Array.from({ length: 64 }, (_, i) => ({ in: 0.3 + Math.abs(noise(2, i)) * 0.55, out: 0.25 + Math.abs(noise(8, i + 3)) * 0.45 })) },
    candle: { phase: 0, list: makeCandles(80, 3.0) },
    line: { phase: 0, s: [makeSeries(200, 2.2, 0.05), makeSeries(200, 5.5, 0.06), makeSeries(200, 9.9, 0.04)] },
    hero: { phase: 0, s: [makeSeries(220, 1.7, 0.045), makeSeries(220, 6.2, 0.055)], cand: makeCandles(60, 6.0) },
  };
}
type SceneData = ReturnType<typeof makeData>;

interface Ctx2D {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  pal: Pal;
  d: SceneData;
}

/* ---------- gemeinsame Primitive ---------- */
function grid({ ctx, w, h, pal }: Ctx2D, a: number) {
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(pal.grid, 0.05 * a);
  const rows = 7;
  for (let i = 1; i < rows; i++) {
    const y = (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = rgba(pal.grid, 0.028 * a);
  const cols = 12;
  for (let i = 1; i < cols; i++) {
    const x = (w / cols) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
}

function smoothPath(ctx: CanvasRenderingContext2D, pts: number[][]) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const mx = (p0[0] + p1[0]) / 2;
    ctx.quadraticCurveTo(p0[0], p0[1], mx, (p0[1] + p1[1]) / 2);
    ctx.lineTo(p1[0], p1[1]);
  }
}
function roundRectTop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}
function roundRectBottom(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.closePath();
}

/* ---------- Szenen ---------- */
// 0 — HERO: weite ruhige Kurven + zarte ferne Kerzen
function sceneHero(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const hero = d.hero;
  const base = h * 0.62;
  const cw = 26;
  const n = hero.cand.length;
  for (let i = 0; i < n; i++) {
    const c = hero.cand[i];
    const x = w - (n - i) * cw + ((hero.phase * 18) % cw);
    if (x < -cw || x > w + cw) continue;
    const col = c.c >= c.o ? pal.up : pal.down;
    const y = (v: number) => base + 130 - v * 240;
    ctx.strokeStyle = rgba(col, 0.1 * a);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y(c.h));
    ctx.lineTo(x, y(c.l));
    ctx.stroke();
    ctx.fillStyle = rgba(col, 0.12 * a);
    const top = y(Math.max(c.o, c.c));
    ctx.fillRect(x - 5, top, 10, Math.max(2, Math.abs(y(c.o) - y(c.c))));
  }
  hero.s.forEach((ser, k) => {
    const col = k === 0 ? pal.accent : pal.soft;
    const pts: number[][] = [];
    for (let i = 0; i < ser.length; i++) {
      const x = (i / (ser.length - 1)) * (w + 80) - 40;
      const wob = Math.sin(i * 0.18 + hero.phase * (k ? 0.6 : 0.9)) * 10;
      pts.push([x, base - ser[i] * (180 + k * 40) + wob + k * 70]);
    }
    smoothPath(ctx, pts);
    ctx.strokeStyle = rgba(col, (k === 0 ? 0.34 : 0.16) * a);
    ctx.lineWidth = k === 0 ? 2.4 : 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();
    if (k === 0) {
      ctx.lineTo(w + 40, h);
      ctx.lineTo(-40, h);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, base - 180, 0, h);
      g.addColorStop(0, rgba(pal.accent, 0.1 * a));
      g.addColorStop(1, rgba(pal.accent, 0));
      ctx.fillStyle = g;
      ctx.fill();
    }
  });
}

// 1 — AREA: Zinseszins-Wachstum, Projektionsfächer
function sceneArea(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const area = d.area;
  const base = h * 0.82;
  const scroll = (area.phase * 26) % (w / 80);
  area.fan.forEach((ser, k) => {
    const pts: number[][] = [];
    const grow = 0.55 + k * 0.22;
    for (let i = 0; i < ser.length; i++) {
      const x = (i / (ser.length - 1)) * (w + 120) - 60 - scroll;
      const ramp = Math.pow(i / (ser.length - 1), 1.35);
      const y = base - (ser[i] * 70 + ramp * (h * 0.5) * grow);
      pts.push([x, y]);
    }
    const main = k === 1;
    if (main) {
      smoothPath(ctx, pts);
      ctx.lineTo(w + 60, base);
      ctx.lineTo(-60, base);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, h * 0.2, 0, base);
      g.addColorStop(0, rgba(pal.accent, 0.16 * a));
      g.addColorStop(1, rgba(pal.accent, 0));
      ctx.fillStyle = g;
      ctx.fill();
    }
    smoothPath(ctx, pts);
    ctx.setLineDash(main ? [] : [2, 7]);
    ctx.strokeStyle = rgba(main ? pal.accent : pal.soft, (main ? 0.4 : 0.18) * a);
    ctx.lineWidth = main ? 2.6 : 1.4;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

// 2 — STEP: aufsteigende Gehaltstreppe
function sceneStep(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const step = d.step;
  const base = h * 0.8;
  const steps = step.steps;
  const segW = (w + 200) / (steps.length - 1);
  const scroll = (step.phase * 18) % segW;
  ctx.beginPath();
  let py: number | null = null;
  for (let i = 0; i < steps.length; i++) {
    const x0 = i * segW - 100 - scroll;
    const x1 = (i + 1) * segW - 100 - scroll;
    const y = base - steps[i] * (h * 0.52);
    if (py === null) ctx.moveTo(x0, y);
    else {
      ctx.lineTo(x0, py);
      ctx.lineTo(x0, y);
    }
    ctx.lineTo(x1, y);
    py = y;
  }
  ctx.strokeStyle = rgba(pal.accent, 0.36 * a);
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "miter";
  ctx.stroke();
  ctx.lineTo(w + 120, base);
  ctx.lineTo(-120, base);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, h * 0.25, 0, base);
  g.addColorStop(0, rgba(pal.accent, 0.12 * a));
  g.addColorStop(1, rgba(pal.accent, 0));
  ctx.fillStyle = g;
  ctx.fill();
  for (let i = 0; i < steps.length; i++) {
    const x = i * segW - 100 - scroll;
    const y = base - steps[i] * (h * 0.52);
    if (x < -20 || x > w + 20) continue;
    const pulse = 0.5 + 0.5 * Math.sin(step.phase * 2 + i);
    ctx.fillStyle = rgba(pal.accent, 0.25 * a);
    ctx.beginPath();
    ctx.arc(x, y, 3.5 + pulse * 1.5, 0, TAU);
    ctx.fill();
  }
}

// 3 — BARS: Cashflow um eine Nulllinie
function sceneBars(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const bars = d.bars;
  const mid = h * 0.56;
  const bw = 18;
  const span = bw + 16;
  const scroll = (bars.phase * 30) % span;
  ctx.strokeStyle = rgba(pal.grid, 0.12 * a);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.lineTo(w, mid);
  ctx.stroke();
  const n = bars.bars.length;
  for (let i = 0; i < n; i++) {
    const x = i * span - scroll - 40;
    if (x < -span || x > w + span) continue;
    const breathe = 0.82 + 0.18 * Math.sin(bars.phase * 1.6 + i * 0.5);
    const inH = bars.bars[i].in * h * 0.34 * breathe;
    const outH = bars.bars[i].out * h * 0.3 * (1.0 - 0.18 * Math.sin(bars.phase * 1.6 + i * 0.5));
    ctx.fillStyle = rgba(pal.accent, 0.2 * a);
    roundRectTop(ctx, x, mid - inH, bw, inH, 3);
    ctx.fill();
    ctx.fillStyle = rgba(pal.down, 0.15 * a);
    roundRectBottom(ctx, x, mid, bw, outH, 3);
    ctx.fill();
  }
}

// 4 — CANDLES: live OHLC
function sceneCandle(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const cd = d.candle;
  const cw = 16;
  const span = cw + 10;
  const visN = Math.ceil(w / span) + 4;
  while (cd.list.length < visN + 2) {
    const last = cd.list[cd.list.length - 1].c;
    const o = last;
    const c = clamp(o + noise(cd.list.length, cd.list.length * 0.4) * 0.06, 0.1, 0.9);
    const hi = Math.min(0.95, Math.max(o, c) + Math.abs(noise(7, cd.list.length)) * 0.05 + 0.01);
    const lo = Math.max(0.05, Math.min(o, c) - Math.abs(noise(11, cd.list.length)) * 0.05 - 0.01);
    cd.list.push({ o, c, h: hi, l: lo });
  }
  const top = h * 0.16;
  const bot = h * 0.86;
  const Y = (v: number) => bot - v * (bot - top);
  const off = (cd.phase * 22) % span;
  const start = cd.list.length - visN - 2;
  const formIdx = cd.list.length - 1;
  const fc = cd.list[formIdx];
  fc.c = clamp(fc.o + noise(99, cd.phase * 0.8) * 0.05, 0.1, 0.9);
  fc.h = Math.min(0.95, Math.max(fc.o, fc.c) + 0.02 + Math.abs(noise(3, cd.phase)) * 0.03);
  fc.l = Math.max(0.05, Math.min(fc.o, fc.c) - 0.02 - Math.abs(noise(4, cd.phase)) * 0.03);
  for (let k = 0; k < visN + 2; k++) {
    const idx = start + k;
    if (idx < 0) continue;
    const c = cd.list[idx];
    const x = k * span - off - span;
    if (x < -span || x > w + span) continue;
    const col = c.c >= c.o ? pal.up : pal.down;
    const af = (idx === formIdx ? 0.5 : 1) * a;
    ctx.strokeStyle = rgba(col, 0.34 * af);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x + cw / 2, Y(c.h));
    ctx.lineTo(x + cw / 2, Y(c.l));
    ctx.stroke();
    const yT = Y(Math.max(c.o, c.c));
    const bh = Math.max(2, Math.abs(Y(c.o) - Y(c.c)));
    ctx.fillStyle = rgba(col, 0.2 * af);
    ctx.fillRect(x, yT, cw, bh);
    ctx.strokeStyle = rgba(col, 0.4 * af);
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, yT + 0.5, cw - 1, bh - 1);
  }
  const lp = Y(fc.c);
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = rgba(pal.accent, 0.28 * a);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, lp);
  ctx.lineTo(w, lp);
  ctx.stroke();
  ctx.setLineDash([]);
}

// 5 — LINES: Portfolio-Kurvenschar + Ticker-Tape
const TICKER_SYMS = ["VWCE", "IWDA", "SPY", "AAPL", "MSFT", "BTC", "EUNL", "TSLA", "NVDA", "DAX", "GOLD", "AGGH"];
function sceneLine(s: Ctx2D, a: number) {
  const { ctx, w, h, pal, d } = s;
  grid(s, a);
  const ln = d.line;
  const base = h * 0.68;
  const cols = [pal.accent, pal.soft, pal.down];
  const amp = [200, 150, 110];
  const scroll = (ln.phase * 24) % (w / 100);
  ln.s.forEach((ser, k) => {
    const pts: number[][] = [];
    for (let i = 0; i < ser.length; i++) {
      const x = (i / (ser.length - 1)) * (w + 120) - 60 - scroll;
      const wob = Math.sin(i * 0.1 + ln.phase * 0.7 + k) * 6;
      pts.push([x, base - ser[i] * amp[k] + wob + k * 18]);
    }
    smoothPath(ctx, pts);
    ctx.strokeStyle = rgba(cols[k], (k === 0 ? 0.4 : 0.18) * a);
    ctx.lineWidth = k === 0 ? 2.4 : 1.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    if (k === 0) {
      ctx.lineTo(w + 60, h);
      ctx.lineTo(-60, h);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, base - amp[0], 0, h);
      g.addColorStop(0, rgba(pal.accent, 0.1 * a));
      g.addColorStop(1, rgba(pal.accent, 0));
      ctx.fillStyle = g;
      ctx.fill();
    }
  });
  const ty = h * 0.93;
  const stepX = 200;
  const off2 = (ln.phase * 40) % stepX;
  ctx.font = "600 13px ui-monospace, monospace";
  ctx.textBaseline = "middle";
  for (let i = 0; i < Math.ceil(w / stepX) + 2; i++) {
    const x = i * stepX - off2;
    const sym = TICKER_SYMS[i % TICKER_SYMS.length];
    const up = noise(i, 3.1) > -0.1;
    ctx.fillStyle = rgba(pal.ink, 0.22 * a);
    ctx.fillText(sym, x, ty);
    const tw = ctx.measureText(sym).width;
    ctx.fillStyle = rgba(up ? pal.up : pal.down, 0.4 * a);
    ctx.fillText((up ? "▲" : "▼") + (0.1 + Math.abs(noise(i, 7)) * 2.4).toFixed(2) + "%", x + tw + 8, ty);
  }
}

const SCENES = [sceneHero, sceneArea, sceneStep, sceneBars, sceneCandle, sceneLine];

/**
 * Fixes Hintergrund-Canvas. `scene` (0–5) wählt die aktive Börsen-Szene; der
 * Wechsel erfolgt als gewichteter Crossfade. Respektiert Reduced-Motion
 * (friert die Bewegung ein, Inhalt bleibt sichtbar).
 */
function readPalette(): Pal {
  return {
    grid: readRgb("--text", [17, 35, 24]),
    ink: readRgb("--text", [17, 35, 24]),
    up: readRgb("--accent-soft", [25, 163, 123]),
    down: readRgb("--red", [214, 69, 59]),
    soft: readRgb("--gold-soft", [212, 175, 95]),
    accent: readRgb("--accent", [15, 122, 90]),
  };
}

export function MarketCanvas({ scene, theme }: { scene: number; theme: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const palRef = useRef<Pal>(readPalette());

  // Farben aus den Tokens neu einlesen, wenn das Theme wechselt.
  useEffect(() => {
    palRef.current = readPalette();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intensity = 0.75;
    const d = makeData();
    const weights: number[] = SCENES.map((_, i) => (i === 0 ? 1 : 0));

    // Größe folgt der eigenen CSS-Box (fixe Inset-Positionierung berücksichtigt
    // bereits die Sidebar) — über ResizeObserver zuverlässig, auch beim ersten Layout.
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - last) / 1000 || 0);
      last = ts;
      ctx.clearRect(0, 0, w, h);

      const speed = reduced ? 0 : 1;
      d.area.phase += dt * 0.5 * speed;
      d.step.phase += dt * 0.5 * speed;
      d.bars.phase += dt * 0.6 * speed;
      d.candle.phase += dt * 0.55 * speed;
      d.line.phase += dt * 0.5 * speed;
      d.hero.phase += dt * 0.4 * speed;

      // Crossfade: framerate-unabhängiges, sanftes Annähern an die Zielgewichte.
      // Größere Basis = gemächlicherer, sauberer Übergang (≈0.7 s statt harter Schnitt).
      const active = clamp(sceneRef.current | 0, 0, SCENES.length - 1);
      const k = 1 - Math.pow(0.01, dt);
      for (let i = 0; i < SCENES.length; i++) {
        const target = i === active ? 1 : 0;
        weights[i] = lerp(weights[i], target, k);
      }

      const s: Ctx2D = { ctx, w, h, pal: palRef.current, d };
      for (let i = 0; i < SCENES.length; i++) {
        const wt = weights[i];
        if (wt < 0.012) continue;
        ctx.save();
        SCENES[i](s, easeIO(clamp(wt, 0, 1)) * intensity);
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas id="market-canvas" ref={canvasRef} aria-hidden="true" />;
}
