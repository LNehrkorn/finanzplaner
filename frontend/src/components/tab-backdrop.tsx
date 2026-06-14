import type { TabId } from "@/app/provider";

/**
 * Dezente, thematische Vektor-Hintergründe pro Tab. Bewusst als Inline-SVG
 * (kein Netzwerk-Asset): smaragd/gold abgestimmt, skaliert verlustfrei, wird
 * im CSS faint maskiert hinter die opaken Karten gelegt — Lesbarkeit bleibt
 * vollständig erhalten. Die Startseite hat eigene Visuals und bekommt keine.
 */

const A = "var(--accent-soft)";
const AD = "var(--accent-deep)";
const G = "var(--gold-soft)";

/** Vermögens-Simulation — Zinseszins-Kurve, die exponentiell steigt. */
function SimScene() {
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bd-sim-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={A} stopOpacity="0.5" />
          <stop offset="100%" stopColor={A} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Gitter */}
      {[120, 200, 280, 360].map((y) => (
        <line key={y} x1="40" y1={y} x2="600" y2={y} stroke={A} strokeOpacity="0.18" strokeWidth="1" />
      ))}
      {/* Eingezahltes Kapital (linear, gestrichelt) */}
      <line x1="60" y1="360" x2="600" y2="210" stroke={G} strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="9 8" strokeLinecap="round" />
      {/* Gesamtvermögen (Zinseszins) – Fläche + Kurve */}
      <path d="M60 360 C 230 350 330 300 430 210 S 560 70 600 60 L600 380 L60 380 Z" fill="url(#bd-sim-area)" />
      <path d="M60 360 C 230 350 330 300 430 210 S 560 70 600 60" stroke={A} strokeWidth="3.5" strokeLinecap="round" />
      {/* Datenpunkte */}
      {[
        [60, 360],
        [240, 332],
        [430, 210],
        [600, 60],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="6" fill="var(--surface)" stroke={A} strokeWidth="3" />
      ))}
      {/* aufsteigende Münzen */}
      <g className="bd-float" stroke={G} strokeOpacity="0.7">
        <g transform="translate(470 150)">
          <ellipse cx="0" cy="0" rx="20" ry="9" fill={G} fillOpacity="0.18" strokeWidth="2.2" />
          <ellipse cx="0" cy="-7" rx="20" ry="9" fill="var(--surface)" strokeWidth="2.2" />
          <text x="0" y="-3" textAnchor="middle" fontSize="11" fontWeight="800" fill={G} stroke="none">€</text>
        </g>
      </g>
    </svg>
  );
}

/** Karriere-Planung — aufsteigende Stufen mit Meilenstein. */
function CareerScene() {
  const steps = [
    [60, 340, 80],
    [170, 300, 80],
    [280, 250, 80],
    [390, 188, 80],
    [500, 110, 80],
  ];
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bd-car-step" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={A} stopOpacity="0.34" />
          <stop offset="100%" stopColor={A} stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {/* Verbindungspfad über die Stufen-Köpfe */}
      <path
        d="M100 340 L210 300 L320 250 L430 188 L540 110"
        stroke={A}
        strokeOpacity="0.5"
        strokeWidth="2.5"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />
      {steps.map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={380 - y} rx="10" fill="url(#bd-car-step)" stroke={A} strokeOpacity="0.6" strokeWidth="2" />
          <circle cx={x + w / 2} cy={y} r="5.5" fill="var(--surface)" stroke={A} strokeWidth="3" />
        </g>
      ))}
      {/* Meilenstein-Stern oben */}
      <g transform="translate(540 70)">
        <g className="bd-float" stroke={G} strokeWidth="2.4" strokeLinejoin="round">
          <path d="M0 -20 L5.9 -6.2 L20 -6.2 L8.5 2.8 L13.2 17 L0 8 L-13.2 17 L-8.5 2.8 L-20 -6.2 L-5.9 -6.2 Z" fill={G} fillOpacity="0.18" />
        </g>
      </g>
    </svg>
  );
}

/** Cashflow-Analyse — fließende Sankey-Bänder. */
function CashflowScene() {
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Quelle */}
      <rect x="60" y="180" width="22" height="120" rx="6" fill={A} fillOpacity="0.55" />
      {/* Bänder, die sich aufteilen */}
      <path d="M82 200 C 240 200 260 110 470 110" stroke={A} strokeOpacity="0.4" strokeWidth="26" strokeLinecap="round" />
      <path d="M82 240 C 250 240 270 235 470 235" stroke={G} strokeOpacity="0.4" strokeWidth="34" strokeLinecap="round" />
      <path d="M82 282 C 240 282 270 360 470 360" stroke="var(--teal)" strokeOpacity="0.32" strokeWidth="22" strokeLinecap="round" />
      {/* Ziel-Knoten */}
      {[
        [110, A],
        [235, G],
        [360, "var(--teal)"],
      ].map(([y, c], i) => (
        <rect key={i} x="470" y={(y as number) - 26} width="20" height="52" rx="6" fill={c as string} fillOpacity="0.6" />
      ))}
      {/* Zirkulations-Pfeil */}
      <g className="bd-float" stroke={A} strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round">
        <path d="M300 410 a 46 46 0 1 1 36 18" fill="none" />
        <path d="M336 428 l 2 -16 l 14 8 Z" fill={A} fillOpacity="0.5" stroke="none" />
      </g>
    </svg>
  );
}

/** ETF-Empfehlung — Globus mit Standort-Pins und Orbit. */
function EtfScene() {
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(330 240)">
        {/* Orbit */}
        <g stroke={G} strokeOpacity="0.45" strokeWidth="2">
          <ellipse cx="0" cy="0" rx="210" ry="92" transform="rotate(-18)" />
          <circle cx="198" cy="-64" r="6" fill={G} fillOpacity="0.6" stroke="none" />
        </g>
        {/* Globus */}
        <circle cx="0" cy="0" r="150" stroke={A} strokeOpacity="0.55" strokeWidth="2.6" />
        <circle cx="0" cy="0" r="150" fill={A} fillOpacity="0.05" />
        {/* Längengrade */}
        {[40, 90, 140].map((rx, i) => (
          <ellipse key={i} cx="0" cy="0" rx={rx} ry="150" stroke={A} strokeOpacity="0.3" strokeWidth="1.6" />
        ))}
        {/* Breitengrade */}
        {[-78, 0, 78].map((y, i) => (
          <ellipse key={i} cx="0" cy={y} rx={Math.sqrt(Math.max(150 * 150 - y * y, 0))} ry="22" stroke={A} strokeOpacity="0.3" strokeWidth="1.6" />
        ))}
      </g>
      {/* Standort-Pins */}
      {([
        [250, 150, G, ""],
        [410, 200, A, "d1"],
        [330, 300, G, "d2"],
      ] as [number, number, string, string][]).map(([x, y, c, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className={`bd-float ${d}`}>
            <path d="M0 0 C -11 -16 -11 -28 0 -28 C 11 -28 11 -16 0 0 Z" fill={c} fillOpacity="0.5" stroke={c} strokeWidth="2" />
            <circle cx="0" cy="-19" r="4" fill="var(--surface)" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Depot-Tracking — Portfolio-Säulen, Kerze und Dividenden-Kalender. */
function DepotScene() {
  const bars = [
    [70, 250, A],
    [120, 190, A],
    [170, 220, A],
    [220, 130, AD],
    [270, 165, A],
  ];
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bd-dep-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={A} stopOpacity="0.5" />
          <stop offset="100%" stopColor={A} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <line x1="50" y1="360" x2="360" y2="360" stroke={A} strokeOpacity="0.3" strokeWidth="2" />
      {/* Säulen */}
      {bars.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="34" height={360 - (y as number)} rx="7" fill="url(#bd-dep-bar)" stroke={A} strokeOpacity="0.5" strokeWidth="2" />
      ))}
      {/* Kerzen */}
      <g stroke={G} strokeWidth="2.4" strokeLinecap="round">
        <line x1="335" y1="150" x2="335" y2="270" />
        <rect x="324" y="180" width="22" height="60" rx="4" fill={G} fillOpacity="0.22" />
        <line x1="385" y1="120" x2="385" y2="250" />
        <rect x="374" y="150" width="22" height="55" rx="4" fill={G} fillOpacity="0.22" />
      </g>
      {/* Dividenden-Kalender (Punkteraster) */}
      <g className="bd-float" transform="translate(450 110)">
        {Array.from({ length: 12 }, (_, k) => {
          const col = k % 4;
          const row = Math.floor(k / 4);
          const on = [1, 4, 7, 10].includes(k);
          return (
            <circle
              key={k}
              cx={col * 38}
              cy={row * 38}
              r="9"
              fill={on ? G : "var(--surface)"}
              fillOpacity={on ? 0.45 : 1}
              stroke={on ? G : A}
              strokeOpacity={on ? 0.7 : 0.4}
              strokeWidth="2"
            />
          );
        })}
      </g>
    </svg>
  );
}

// Auch von der Startseite genutzt (als überblendende Vollflächen-Hintergründe).
export const SCENES: Partial<Record<TabId, () => JSX.Element>> = {
  sim: SimScene,
  career: CareerScene,
  cashflow: CashflowScene,
  etf: EtfScene,
  depot: DepotScene,
};

export function TabBackdrop({ tab }: { tab: TabId }) {
  const Scene = SCENES[tab];
  if (!Scene) return null;
  return (
    <div className="tab-backdrop" aria-hidden="true">
      <Scene />
    </div>
  );
}
