import { useMemo, useRef, useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import geoData from "world-atlas/countries-110m.json";
import type { DisplayRegion } from "@/types";

type Tip = { x: number; y: number; label: string; pct: number } | null;

/** ISO-3166-numerisch normalisieren (TopoJSON nutzt teils führende Nullen, teils nicht). */
const norm = (iso: string | number) => String(parseInt(String(iso), 10));

/**
 * Weltkarte der geografischen Portfolio-Verteilung. Vertretene Länder werden
 * nach Anteil eingefärbt; beim Hovern erscheint Land + Portfolio-Prozent.
 */
export function PortfolioWorldMap({
  exposure,
  displayRegions,
}: {
  exposure: Record<string, number>;
  displayRegions: DisplayRegion[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>(null);

  const { byIso, maxPct } = useMemo(() => {
    const byIso = new Map<string, { label: string; pct: number }>();
    let maxPct = 0;
    for (const r of displayRegions) {
      if (!r.iso) continue;
      const pct = (exposure[r.key] || 0) * 100;
      if (pct <= 0.05) continue;
      byIso.set(norm(r.iso), { label: r.label, pct });
      if (pct > maxPct) maxPct = pct;
    }
    return { byIso, maxPct };
  }, [exposure, displayRegions]);

  /** Smaragd-Skala nach Anteil — sqrt hebt kleine Anteile sichtbar an. */
  const fillFor = (pct: number): string => {
    const t = maxPct > 0 ? Math.sqrt(pct / maxPct) : 0;
    const light = 86 - t * 52; // 86 % → 34 % Helligkeit
    return `hsl(160 52% ${light}%)`;
  };

  return (
    <div className="world-map-wrap" ref={wrapRef} onMouseLeave={() => setTip(null)}>
      <ComposableMap
        projection="geoEqualEarth"
        width={800}
        height={372}
        projectionConfig={{ scale: 150, center: [12, 8] }}
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography={geoData as Record<string, unknown>}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const hit = byIso.get(norm(geo.id));
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={hit ? fillFor(hit.pct) : "var(--panel-2)"}
                  stroke="var(--surface)"
                  strokeWidth={0.4}
                  style={{
                    default: { outline: "none" },
                    hover: {
                      outline: "none",
                      fill: hit ? "var(--accent-soft)" : "var(--line)",
                      cursor: hit ? "pointer" : "default",
                    },
                    pressed: { outline: "none" },
                  }}
                  onMouseMove={(e) => {
                    if (!hit) {
                      setTip(null);
                      return;
                    }
                    const rect = wrapRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    setTip({ x: e.clientX - rect.left, y: e.clientY - rect.top, label: hit.label, pct: hit.pct });
                  }}
                  onMouseLeave={() => setTip(null)}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
      {tip && (
        <div className="map-tooltip" style={{ left: tip.x, top: tip.y }}>
          <strong>{tip.label}</strong>
          <span>{tip.pct.toFixed(1).replace(".", ",")} % des Portfolios</span>
        </div>
      )}
    </div>
  );
}
