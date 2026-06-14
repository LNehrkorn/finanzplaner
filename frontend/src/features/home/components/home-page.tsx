import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/app/provider";
import { IconArrowRight, IconBolt, IconGlobe, IconShield } from "@/components/icons";
import { HeroVisual } from "./illustrations";
import { MarketCanvas } from "./market-canvas";
import { TOOLS, ToolCard } from "./tool-card";

// Canvas-Szene je Sektion: 0 Hero · 1 Area · 2 Step · 3 Bars · 4 Candle · 5 Line.
// Abschnitt 0 = Hero, 1–5 = Werkzeuge, letzter = Abschluss (wieder Hero-Szene).
const SECTION_SCENES = [0, 1, 2, 3, 4, 5, 0];
const STEPS_IDX = SECTION_SCENES.length - 1;

/**
 * Verfolgt, welcher Abschnitt dem Viewport-Zentrum am nächsten liegt — über einen
 * per requestAnimationFrame gedrosselten Scroll-Handler (ein Lese-Durchlauf pro
 * Frame, kein Layout-Thrashing). Wechselt dadurch früh & kontinuierlich, sodass
 * der Hintergrund-Crossfade sauber mitläuft (statt erst beim exakten Mittentreffer).
 */
function useActiveSection(count: number) {
  const [active, setActive] = useState(0);
  const els = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const mid = window.innerHeight / 2;
      let best = 0;
      let bestDist = Infinity;
      els.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    const t = setTimeout(update, 300); // nach dem Tab-Einblenden erneut messen
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(t);
    };
  }, [count]);

  const register = (i: number) => (el: HTMLElement | null) => {
    els.current[i] = el;
  };
  return { active, register };
}

export function HomePage() {
  const { setTab, theme } = useApp();
  const { active, register } = useActiveSection(SECTION_SCENES.length);

  // Scroll-Snap nur auf der Startseite aktivieren (nicht für die übrigen Tabs).
  useEffect(() => {
    document.documentElement.classList.add("home-snap");
    return () => document.documentElement.classList.remove("home-snap");
  }, []);

  const scrollToIdx = (idx: number) =>
    document.getElementById(`home-sec-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="home home-scroll">
      {/* Hintergrund UND Sektions-Punkte per Portal an <body> — entkoppelt von
          transformierten Vorfahren (die Tab-Einblend-Animation hinterlässt eine
          Identitäts-Matrix als transform, die sonst position:fixed einsperrt). */}
      {createPortal(
        <>
          <MarketCanvas scene={SECTION_SCENES[active] ?? 0} theme={theme} />
          <div className="bg-wash" aria-hidden="true" />

          <nav className="home-dots" aria-label="Werkzeuge">
            {TOOLS.map((t, i) => (
              <button
                key={t.tab}
                className={`home-dot ${active === i + 1 ? "active" : ""}`}
                onClick={() => scrollToIdx(i + 1)}
                aria-label={t.name}
                aria-current={active === i + 1}
              >
                <span className="hd-label">{t.name}</span>
                <span className="hd-pip" />
              </button>
            ))}
          </nav>
        </>,
        document.body,
      )}

      <section className="home-sec hero" id="home-sec-0" data-idx={0} ref={register(0)}>
        <div className="hero-blob b1" />
        <div className="hero-blob b2" />
        <div className="hero-blob b3" />

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="dot" />
              Persönliche Finanzplanung — klar &amp; nachvollziehbar
            </div>

            <h1>
              Dein Vermögen.
              <br />
              <span className="grad">Klar geplant mit Finext.</span>
            </h1>

            <p className="hero-sub">
              Simulation, Karriere, Cashflow, ETF-Auswahl und Depot — in einem Werkzeug. Plane deine finanzielle
              Zukunft auf Basis transparenter Annahmen, ohne Fachchinesisch.
            </p>

            <div className="hero-actions">
              <button className="btn primary" onClick={() => setTab("sim")}>
                Simulation starten
                <IconArrowRight size={15} />
              </button>
              <button className="btn" onClick={() => scrollToIdx(1)}>
                Module entdecken
              </button>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <IconShield size={16} />
                Lokal gespeichert
              </div>
              <div className="trust-item">
                <IconBolt size={16} />
                Echtzeit-Ergebnisse
              </div>
              <div className="trust-item">
                <IconGlobe size={16} />
                30+ Welt-ETFs
              </div>
            </div>
          </div>

          <div className="hero-figure">
            <HeroVisual />
          </div>
        </div>

        <button className="scroll-cue" onClick={() => scrollToIdx(1)} aria-label="Zu den Modulen scrollen">
          <span>Module</span>
          <span className="sc-arrow" style={{ display: "inline-flex", transform: "rotate(90deg)" }}>
            <IconArrowRight size={14} />
          </span>
        </button>
      </section>

      {TOOLS.map((tool, i) => {
        const idx = i + 1;
        return (
          <section
            key={tool.tab}
            id={`home-sec-${idx}`}
            data-idx={idx}
            ref={register(idx)}
            className={`home-sec tool-sec ${active === idx ? "is-active" : ""}`}
          >
            <span className="ghost-index">{String(idx).padStart(2, "0")}</span>
            <ToolCard tool={tool} />
          </section>
        );
      })}

      <section className="home-sec home-steps-section" id={`home-sec-${STEPS_IDX}`} data-idx={STEPS_IDX} ref={register(STEPS_IDX)}>
        <div className="home-steps-inner">
          <div className="home-section-head">
            <h2 className="home-sec-title">So funktioniert&apos;s</h2>
            <p className="home-sec-sub">In drei Schritten vom heutigen Budget zum belastbaren Vermögensplan.</p>
          </div>

          <div className="home-steps">
            {[
              { n: "1", h: "Lage erfassen", p: "Einkommen, Sparrate und Ausgaben eingeben — Cashflow und Karriere liefern die Basis." },
              { n: "2", h: "Strategie wählen", p: "Aus ETF-Plänen wählen oder Regionen selbst gewichten und das Risiko festlegen." },
              { n: "3", h: "Zukunft simulieren", p: "Vermögensentwicklung, Meilensteine und Dividenden über Jahrzehnte sehen." },
            ].map((s) => (
              <div className="step-card" key={s.n}>
                <div className="step-num">{s.n}</div>
                <h4>{s.h}</h4>
                <p>{s.p}</p>
              </div>
            ))}
          </div>

          <p className="home-foot">
            Finext arbeitet mit vereinfachten Modellrechnungen und historischen Annahmen. Die Ergebnisse sind
            Schätzungen und keine Anlageberatung.
          </p>
        </div>
      </section>
    </div>
  );
}
