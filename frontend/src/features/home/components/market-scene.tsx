// Generischer Aktienmarkt-Hintergrund für Hero & Abschluss der Startseite:
// Diagramm-Raster, Candlesticks, aufsteigende Kurve, Münzen und Ticker-Zahlen.
// Bewusst hell/dezent gehalten — wird im CSS faint maskiert hinter den Inhalt gelegt.

const A = "var(--accent-soft)";
const AD = "var(--accent-deep)";
const G = "var(--gold-soft)";

export function MarketScene() {
  // Candlestick-Reihe (x, oben, unten, bullish?)
  const candles: [number, number, number, boolean][] = [
    [70, 250, 320, true],
    [110, 210, 300, true],
    [150, 230, 290, false],
    [190, 180, 250, true],
    [230, 200, 270, false],
    [270, 150, 230, true],
    [310, 130, 210, true],
  ];
  return (
    <svg viewBox="0 0 640 480" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mkt-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={A} stopOpacity="0.42" />
          <stop offset="100%" stopColor={A} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Diagramm-Raster */}
      {[100, 170, 240, 310, 380].map((y) => (
        <line key={"h" + y} x1="40" y1={y} x2="600" y2={y} stroke={A} strokeOpacity="0.14" strokeWidth="1" />
      ))}
      {[120, 220, 320, 420, 520].map((x) => (
        <line key={"v" + x} x1={x} y1="80" x2={x} y2="400" stroke={A} strokeOpacity="0.1" strokeWidth="1" />
      ))}

      {/* Ticker-Zahlen oben */}
      <g fontSize="13" fontWeight="700" fontFamily="monospace" fill={A} fillOpacity="0.4">
        <text x="48" y="64">+1,8%</text>
        <text x="150" y="64" fill={G} fillOpacity="0.5">412.860</text>
        <text x="280" y="64">−0,4%</text>
        <text x="372" y="64" fill={G} fillOpacity="0.5">7,2%</text>
        <text x="470" y="64">▲ 268k</text>
      </g>

      {/* Candlesticks */}
      <g strokeWidth="2.4" strokeLinecap="round">
        {candles.map(([x, top, bot, up], i) => {
          const c = up ? A : G;
          const bodyTop = up ? top + 14 : top;
          const bodyH = Math.abs(bot - top) - 28;
          return (
            <g key={i} stroke={c}>
              <line x1={x} y1={top - 12} x2={x} y2={bot + 12} strokeOpacity="0.45" />
              <rect
                x={x - 9}
                y={bodyTop}
                width="18"
                height={Math.max(bodyH, 10)}
                rx="3"
                fill={c}
                fillOpacity="0.16"
                strokeOpacity="0.55"
              />
            </g>
          );
        })}
      </g>

      {/* Aufsteigende Trend-Kurve + Fläche */}
      <path d="M60 360 C 180 350 250 300 360 220 S 540 110 600 96 L600 400 L60 400 Z" fill="url(#mkt-area)" />
      <path d="M60 360 C 180 350 250 300 360 220 S 540 110 600 96" stroke={AD} strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />

      {/* schwebende Münzen */}
      <g className="bd-float" stroke={G} strokeOpacity="0.7" strokeWidth="2.2">
        <g transform="translate(500 170)">
          <ellipse cx="0" cy="0" rx="22" ry="10" fill={G} fillOpacity="0.16" />
          <ellipse cx="0" cy="-8" rx="22" ry="10" fill="var(--surface)" />
          <text x="0" y="-3" textAnchor="middle" fontSize="13" fontWeight="800" fill={G} stroke="none">€</text>
        </g>
      </g>
      <g className="bd-float d1" stroke={G} strokeOpacity="0.6" strokeWidth="2">
        <g transform="translate(95 140)">
          <ellipse cx="0" cy="0" rx="16" ry="7" fill={G} fillOpacity="0.14" />
          <ellipse cx="0" cy="-6" rx="16" ry="7" fill="var(--surface)" />
          <text x="0" y="-2" textAnchor="middle" fontSize="10" fontWeight="800" fill={G} stroke="none">$</text>
        </g>
      </g>
    </svg>
  );
}
