// Animierte Vektor-Illustrationen (SVG/CSS) im Finanzthema.
// Nutzt die Animations-Hilfsklassen aus styles.css (.art .draw/.grow/.flow/.orbit/.pulse/.floaty/.late).

import { IconArrowRight, IconCoins, IconShield } from "@/components/icons";

/* ── Hero: animierte Portfolio-Karte ───────────────────────────────────────── */

export function HeroVisual() {
  return (
    <div className="hero-figure-inner">
      <div className="hv-float f-top">
        <span className="fi">
          <IconCoins size={15} />
        </span>
        <span className="ft">
          <b>+7,2 %</b>
          <span>Ø Rendite p.a.</span>
        </span>
      </div>

      <div className="hv-card">
        <div className="hv-head">
          <div>
            <div className="hv-title">Portfolio-Projektion</div>
            <div className="hv-sub">ETF-Sparplan · 25 Jahre</div>
          </div>
          <span className="hv-live">
            <span className="dot" />
            Live
          </span>
        </div>

        <div className="hv-value">412.860 €</div>
        <div className="hv-delta">
          <span style={{ display: "inline-flex", transform: "rotate(-45deg)" }}>
            <IconArrowRight size={13} />
          </span>
          +268.400 € Gewinn
        </div>

        <div className="hv-chart">
          <HeroSparkline />
        </div>

        <div className="hv-bars">
          <div className="hv-barcol">
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "82%" }} />
            </div>
            <div className="bar-lbl">ETF 80 %</div>
          </div>
          <div className="hv-barcol">
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "55%" }} />
            </div>
            <div className="bar-lbl">DIVIDENDE</div>
          </div>
          <div className="hv-barcol">
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "30%" }} />
            </div>
            <div className="bar-lbl">TAGESGELD</div>
          </div>
        </div>
      </div>

      <div className="hv-float f-bot">
        <span className="fi">
          <IconShield size={15} />
        </span>
        <span className="ft">
          <b>Lokal</b>
          <span>Daten bleiben bei dir</span>
        </span>
      </div>
    </div>
  );
}

function HeroSparkline() {
  return (
    <svg className="art" viewBox="0 0 300 130" preserveAspectRatio="none" role="img" aria-label="Vermögensentwicklung">
      <defs>
        <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Gitterlinien */}
      {[26, 58, 90].map((y) => (
        <line key={y} className="late" x1="4" y1={y} x2="296" y2={y} stroke="var(--line)" strokeWidth="1" strokeDasharray="2 5" />
      ))}

      {/* Fläche */}
      <path
        d="M4,112 C 54,104 78,90 110,82 C 150,72 168,58 200,46 C 240,32 264,24 296,12 L296,124 L4,124 Z"
        fill="url(#heroArea)"
      />
      {/* Eingezahltes Kapital (gestrichelt, Gold) */}
      <path
        className="flow"
        d="M4,114 C 60,110 120,104 180,96 C 230,90 270,84 296,80"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Vermögenskurve */}
      <path
        className="draw"
        d="M4,112 C 54,104 78,90 110,82 C 150,72 168,58 200,46 C 240,32 264,24 296,12"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Endpunkt */}
      <circle className="pulse" cx="296" cy="12" r="4.5" fill="var(--accent)" />
      <circle cx="296" cy="12" r="2" fill="#fff" />
    </svg>
  );
}

/* ── Feature-Detail-Illustrationen ─────────────────────────────────────────── */

const VB = "0 0 320 250";

export function ArtSimulation() {
  return (
    <svg className="art" viewBox={VB} role="img" aria-label="Vermögenssimulation">
      <defs>
        <linearGradient id="simArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Achsen */}
      <line x1="34" y1="24" x2="34" y2="204" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="34" y1="204" x2="296" y2="204" stroke="var(--line)" strokeWidth="1.5" />
      {/* Säulen */}
      {[
        { x: 70, h: 46, c: "var(--accent-soft)", cls: "g1" },
        { x: 118, h: 84, c: "var(--accent-soft)", cls: "g2" },
        { x: 166, h: 120, c: "var(--accent)", cls: "g3" },
        { x: 214, h: 160, c: "var(--accent)", cls: "g4" },
      ].map((b) => (
        <rect key={b.x} className={`grow ${b.cls}`} x={b.x} y={204 - b.h} width="26" height={b.h} rx="6" fill={b.c} opacity="0.85" />
      ))}
      {/* Ziellinie */}
      <line className="late" x1="34" y1="40" x2="296" y2="40" stroke="var(--gold)" strokeWidth="1.6" strokeDasharray="5 4" />
      <text className="late" x="290" y="34" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--gold)">Ziel</text>
      {/* Kurve */}
      <path className="draw" d="M40,180 C 90,160 110,120 150,96 C 196,68 232,48 288,30"
        fill="none" stroke="var(--accent-deep)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M40,180 C 90,160 110,120 150,96 C 196,68 232,48 288,30 L288,204 L40,204 Z" fill="url(#simArea)" opacity="0.5" />
      <circle className="pulse" cx="288" cy="30" r="5" fill="var(--accent)" />
      <circle cx="288" cy="30" r="2.2" fill="#fff" />
      {/* schwebende Münze */}
      <g className="floaty f2">
        <circle cx="250" cy="86" r="15" fill="var(--gold)" opacity="0.16" />
        <circle cx="250" cy="86" r="15" fill="none" stroke="var(--gold)" strokeWidth="1.6" />
        <text x="250" y="91" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--gold)">€</text>
      </g>
    </svg>
  );
}

export function ArtCareer() {
  const steps = [
    { x: 36, y: 168, cls: "g1" },
    { x: 110, y: 132, cls: "g2" },
    { x: 184, y: 92, cls: "g3" },
    { x: 258, y: 50, cls: "g4" },
  ];
  return (
    <svg className="art" viewBox={VB} role="img" aria-label="Karriereplanung">
      {/* aufsteigender Pfad */}
      <path className="draw" d="M50,176 L124,140 L198,100 L272,58"
        fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Stufen */}
      {steps.map((s, i) => (
        <g key={s.x} className={`grow ${s.cls}`}>
          <rect x={s.x} y={s.y} width="52" height={208 - s.y} rx="8"
            fill={i === steps.length - 1 ? "var(--accent)" : "var(--panel-2)"}
            stroke={i === steps.length - 1 ? "var(--accent)" : "var(--line)"} strokeWidth="1.5" />
          <rect x={s.x + 12} y={s.y + 14} width="28" height="5" rx="2.5"
            fill={i === steps.length - 1 ? "#fff" : "var(--accent)"} opacity="0.85" />
          <rect x={s.x + 12} y={s.y + 24} width="18" height="4" rx="2"
            fill={i === steps.length - 1 ? "#fff" : "var(--muted)"} opacity="0.5" />
        </g>
      ))}
      {/* Knoten auf dem Pfad */}
      {steps.map((s) => (
        <circle key={"n" + s.x} className="pulse" cx={s.x + 26} cy={s.y} r="4.5" fill="var(--accent-deep)" />
      ))}
      {/* schwebender Aufwärtspfeil */}
      <g className="floaty">
        <circle cx="284" cy="34" r="15" fill="var(--accent)" opacity="0.14" />
        <path d="M284,42 L284,27 M278,33 L284,27 L290,33" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function ArtCashflow() {
  return (
    <svg className="art" viewBox={VB} role="img" aria-label="Cashflow-Analyse">
      {/* zentraler Knoten (Budget) */}
      <rect x="132" y="98" width="56" height="56" rx="14" fill="var(--accent)" opacity="0.12" />
      <rect x="132" y="98" width="56" height="56" rx="14" fill="none" stroke="var(--accent)" strokeWidth="1.8" />
      <path d="M148,126 h24 M160,114 v24" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      {/* Einnahmen (links, grün, fließend) */}
      {[108, 126].map((y, i) => (
        <path key={"in" + y} className="flow" d={`M18,${y} C 70,${y} 90,126 132,126`}
          fill="none" stroke="var(--accent-soft)" strokeWidth="3" strokeLinecap="round" opacity={0.8 - i * 0.15} />
      ))}
      <circle className="pulse" cx="18" cy="108" r="5" fill="var(--accent-soft)" />
      <circle className="pulse" cx="18" cy="126" r="5" fill="var(--accent-soft)" />
      {/* Ausgaben (rechts, gold/grau, fließend) */}
      {[
        { y: 96, c: "var(--gold)" },
        { y: 120, c: "var(--muted)" },
        { y: 144, c: "var(--gold-soft)" },
      ].map((o, i) => (
        <path key={"out" + o.y} className="flow" d={`M188,126 C 232,126 248,${o.y} 300,${o.y}`}
          fill="none" stroke={o.c} strokeWidth="2.6" strokeLinecap="round" opacity="0.7" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      {[96, 120, 144].map((y) => (
        <circle key={"od" + y} cx="300" cy={y} r="4" fill="var(--gold)" opacity="0.6" />
      ))}
      {/* Labels */}
      <text className="late" x="14" y="92" fontSize="10" fontWeight="700" fill="var(--accent)">Einnahmen</text>
      <text className="late" x="306" y="80" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--gold)">Ausgaben</text>
    </svg>
  );
}

export function ArtEtf() {
  const cx = 160;
  const cy = 122;
  return (
    <svg className="art" viewBox={VB} role="img" aria-label="ETF-Empfehlung">
      {/* Allokations-Donut */}
      <circle cx={cx} cy={cy} r="58" fill="none" stroke="var(--line)" strokeWidth="14" />
      <circle className="draw" cx={cx} cy={cy} r="58" fill="none" stroke="var(--accent)" strokeWidth="14"
        strokeLinecap="round" strokeDasharray="220 365" transform={`rotate(-90 ${cx} ${cy})`} />
      <circle className="draw" cx={cx} cy={cy} r="58" fill="none" stroke="var(--gold)" strokeWidth="14"
        strokeLinecap="round" strokeDasharray="90 365" transform={`rotate(60 ${cx} ${cy})`} style={{ animationDelay: "0.5s" }} />
      <circle className="draw" cx={cx} cy={cy} r="58" fill="none" stroke="var(--teal)" strokeWidth="14"
        strokeLinecap="round" strokeDasharray="40 365" transform={`rotate(135 ${cx} ${cy})`} style={{ animationDelay: "0.8s" }} />
      {/* Globus-Kern */}
      <circle cx={cx} cy={cy} r="34" fill="var(--panel)" stroke="var(--line)" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="34" fill="none" stroke="var(--accent)" strokeWidth="1.4" opacity="0.5" />
      <ellipse cx={cx} cy={cy} rx="14" ry="34" fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0.4" />
      <line x1={cx - 34} y1={cy} x2={cx + 34} y2={cy} stroke="var(--accent)" strokeWidth="1.2" opacity="0.4" />
      {/* umlaufende Regionen-Punkte */}
      <g className="orbit" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle cx={cx} cy={cy - 80} r="6" fill="var(--accent)" />
        <circle cx={cx + 80} cy={cy} r="5" fill="var(--gold)" />
        <circle cx={cx} cy={cy + 80} r="5" fill="var(--teal)" />
        <circle cx={cx - 80} cy={cy} r="4" fill="var(--accent-soft)" />
      </g>
    </svg>
  );
}

export function ArtDepot() {
  return (
    <svg className="art" viewBox={VB} role="img" aria-label="Depot-Tracking">
      {/* Münzstapel */}
      {[
        { y: 188, w: 64, cls: "g1" },
        { y: 168, w: 64, cls: "g2" },
        { y: 148, w: 64, cls: "g3" },
      ].map((c, i) => (
        <g key={c.y} className={`grow ${c.cls}`}>
          <ellipse cx="78" cy={c.y + 14} rx={c.w / 2} ry="9" fill="var(--gold)" opacity={0.85 - i * 0.08} />
          <rect x={78 - c.w / 2} y={c.y - 4} width={c.w} height="18" fill="var(--gold)" opacity={0.7 - i * 0.06} />
          <ellipse cx="78" cy={c.y - 4} rx={c.w / 2} ry="9" fill="var(--gold-soft)" />
          <text x="78" y={c.y} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">€</text>
        </g>
      ))}
      {/* Dividenden-Balken */}
      {[
        { x: 168, h: 40, cls: "g2" },
        { x: 200, h: 66, cls: "g3" },
        { x: 232, h: 52, cls: "g4" },
        { x: 264, h: 86, cls: "g4" },
      ].map((b) => (
        <rect key={b.x} className={`grow ${b.cls}`} x={b.x} y={196 - b.h} width="22" height={b.h} rx="5" fill="var(--accent)" opacity="0.85" />
      ))}
      <line x1="160" y1="196" x2="296" y2="196" stroke="var(--line)" strokeWidth="1.5" />
      {/* Kalender-Chip */}
      <g className="floaty f3">
        <rect x="176" y="36" width="80" height="58" rx="11" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
        <rect x="176" y="36" width="80" height="18" rx="11" fill="var(--accent)" opacity="0.14" />
        <text x="216" y="49" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--accent)">DIVIDENDEN</text>
        {[0, 1, 2, 3].map((c) =>
          [0, 1].map((r) => {
            const on = (c + r) % 3 === 0;
            return (
              <rect key={`${c}-${r}`} x={185 + c * 16} y={60 + r * 14} width="11" height="10" rx="2.5"
                fill={on ? "var(--gold)" : "var(--panel-2)"} stroke="var(--line-soft)" strokeWidth="1" />
            );
          })
        )}
      </g>
      {/* Funke */}
      <g className="floaty">
        <circle cx="280" cy="44" r="13" fill="var(--accent)" opacity="0.12" />
        <path d="M281,37 L274,46 h5 l-1,7 7-9 h-5 z" fill="var(--accent)" stroke="none" />
      </g>
    </svg>
  );
}
