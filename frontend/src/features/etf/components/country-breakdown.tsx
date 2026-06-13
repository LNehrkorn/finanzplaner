import { useMemo } from "react";
import { FlagBadge } from "@/components/icons";
import type { DisplayRegion } from "@/types";

type Row = { r: DisplayRegion; pct: number };

/**
 * Schriftliche Aufschlüsselung der Länder (getrennt nach Industrie- und
 * Schwellenländern) plus eine Verteilung nach geografischer Großregion.
 */
export function CountryBreakdown({
  exposure,
  displayRegions,
}: {
  exposure: Record<string, number>;
  displayRegions: DisplayRegion[];
}) {
  const { dev, em, geo } = useMemo(() => {
    const byKey = new Map(displayRegions.map((r) => [r.key, r]));
    const dev: Row[] = [];
    const em: Row[] = [];
    const geoMap = new Map<string, number>();
    for (const [key, frac] of Object.entries(exposure)) {
      const r = byKey.get(key);
      const pct = frac * 100;
      if (!r || pct <= 0.05) continue;
      (r.group === "em" ? em : dev).push({ r, pct });
      const g = r.geo || "Übrige Regionen";
      geoMap.set(g, (geoMap.get(g) || 0) + pct);
    }
    dev.sort((a, b) => b.pct - a.pct);
    em.sort((a, b) => b.pct - a.pct);
    const geo = [...geoMap.entries()].map(([label, pct]) => ({ label, pct })).sort((a, b) => b.pct - a.pct);
    return { dev, em, geo };
  }, [exposure, displayRegions]);

  const devSum = dev.reduce((s, x) => s + x.pct, 0);
  const emSum = em.reduce((s, x) => s + x.pct, 0);
  const geoMax = Math.max(...geo.map((g) => g.pct), 0.1);

  return (
    <div className="country-breakdown">
      <div className="cb-cols">
        <CountryColumn title="Industrieländer" sum={devSum} rows={dev} accent="var(--accent)" />
        <CountryColumn title="Schwellenländer" sum={emSum} rows={em} accent="var(--gold)" />
      </div>

      {geo.length > 0 && (
        <div className="geo-block">
          <div className="cb-col-head">
            <span>Geografische Regionen</span>
          </div>
          <div className="geo-bars">
            {geo.map((g) => (
              <div className="geo-row" key={g.label}>
                <span className="geo-label">{g.label}</span>
                <div className="geo-track">
                  <div className="geo-fill" style={{ width: `${(g.pct / geoMax) * 100}%` }} />
                </div>
                <span className="geo-pct">{g.pct.toFixed(1).replace(".", ",")} %</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CountryColumn({ title, sum, rows, accent }: { title: string; sum: number; rows: Row[]; accent: string }) {
  if (rows.length === 0) return null;
  return (
    <div className="cb-col">
      <div className="cb-col-head">
        <span>{title}</span>
        <span className="cb-sum" style={{ color: accent }}>
          {sum.toFixed(1).replace(".", ",")} %
        </span>
      </div>
      {rows.map(({ r, pct }) => (
        <div className="cb-row" key={r.key}>
          <FlagBadge code={r.code} />
          <span className="cb-name">{r.label}</span>
          <span className="cb-pct">{pct.toFixed(1).replace(".", ",")} %</span>
        </div>
      ))}
    </div>
  );
}
