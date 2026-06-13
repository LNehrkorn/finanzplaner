import { useState } from "react";
import { useApp, type TabId } from "@/app/provider";
import {
  IconArrowRight,
  IconBolt,
  IconBriefcase,
  IconChart,
  IconCheck,
  IconFlow,
  IconGlobe,
  IconShield,
  IconWallet,
} from "@/components/icons";
import {
  ArtCareer,
  ArtCashflow,
  ArtDepot,
  ArtEtf,
  ArtSimulation,
  HeroVisual,
} from "./illustrations";

interface Feature {
  tab: TabId;
  icon: React.ReactNode;
  title: string;
  tag: string;
  short: string;
  kicker: string;
  lead: string;
  points: { title: string; desc: string }[];
  stats: { v: string; k: string }[];
  art: React.ReactNode;
}

const FEATURES: Feature[] = [
  {
    tab: "sim",
    icon: <IconChart size={22} />,
    title: "Vermögens-Simulation",
    tag: "Prognose",
    short: "Sparrate, Rendite & Horizont eingeben — Vermögen über Jahrzehnte sehen.",
    kicker: "Vermögens-Simulation",
    lead: "Übersetze deine monatliche Sparrate in eine belastbare Langfrist-Projektion — inklusive Zinseszins, Etappen und Zielmarken.",
    points: [
      { title: "Zinseszins sichtbar gemacht", desc: "ETF- und Tagesgeld-Sparraten getrennt mit realistischer Rendite gerechnet." },
      { title: "Etappen & Ziele", desc: "Sparrate ab bestimmten Jahren ändern und Zielvermögen markieren." },
      { title: "Steuern & Ausschüttung", desc: "Thesaurierend oder ausschüttend — inkl. Kapitalertragssteuer & Pauschbetrag." },
    ],
    stats: [
      { v: "50 J.", k: "Horizont" },
      { v: "€/Monat", k: "Sparrate" },
      { v: "Echtzeit", k: "Berechnung" },
    ],
    art: <ArtSimulation />,
  },
  {
    tab: "career",
    icon: <IconBriefcase size={22} />,
    title: "Karriere-Planung",
    tag: "Einkommen",
    short: "Gehaltsstufen abbilden — automatisch in die Sparrate übersetzt.",
    kicker: "Karriere-Planung",
    lead: "Bilde die Stationen deiner Laufbahn ab. Aus jedem Gehaltssprung wird automatisch eine neue Sparrate für den Vermögensplan.",
    points: [
      { title: "Gehaltsstufen als Zeitstrahl", desc: "Brutto/Netto je Karrierestufe mit Start­jahr abbilden." },
      { title: "Automatische Sparrate", desc: "Sparquote je Stufe fließt direkt in die Simulation ein." },
      { title: "ETF-Quote steuern", desc: "Aufteilung zwischen ETF und Tagesgeld pro Lebensphase." },
    ],
    stats: [
      { v: "Brutto→Netto", k: "je Stufe" },
      { v: "Auto", k: "Sparquote" },
      { v: "Flow", k: "Ansicht" },
    ],
    art: <ArtCareer />,
  },
  {
    tab: "cashflow",
    icon: <IconFlow size={22} />,
    title: "Cashflow-Analyse",
    tag: "Budget",
    short: "Einnahmen & Ausgaben als Flussdiagramm — sehen, was zum Sparen bleibt.",
    kicker: "Cashflow-Analyse",
    lead: "Erfasse Einnahmen und Ausgaben und sieh als Flussdiagramm, wohin dein Geld läuft — und wie viel am Monatsende übrig bleibt.",
    points: [
      { title: "Sankey-Visualisierung", desc: "Jeder Euro-Strom von der Einnahme bis zur Ausgabe sichtbar." },
      { title: "Sparpotenzial erkennen", desc: "Auf einen Blick, welcher Posten am meisten kostet." },
      { title: "Direkt in die Simulation", desc: "Der freie Betrag wird zur Sparrate deines Plans." },
    ],
    stats: [
      { v: "Sankey", k: "Diagramm" },
      { v: "Live", k: "Update" },
      { v: "Netto", k: "Sparrate" },
    ],
    art: <ArtCashflow />,
  },
  {
    tab: "etf",
    icon: <IconGlobe size={22} />,
    title: "ETF-Empfehlung",
    tag: "30+ ETFs",
    short: "Fertige Portfolios wählen oder Regionen-Gewichtung selbst bestimmen.",
    kicker: "ETF-Empfehlung",
    lead: "Wähle aus kuratierten Portfolio-Plänen oder gewichte Weltregionen selbst — mit Kennzahlen, Risiko und Ausschüttungsprofil je ETF.",
    points: [
      { title: "Kuratierte Pläne", desc: "Von defensiv bis wachstumsstark — passend zu deinem Risiko." },
      { title: "Regionen-Mix", desc: "Industrie-, Schwellen- und Nebenwerte frei gewichten." },
      { title: "Transparente Kennzahlen", desc: "TER, Risikoeinstufung und Ausschüttung je ETF im Vergleich." },
    ],
    stats: [
      { v: "30+", k: "ETFs" },
      { v: "Welt", k: "Regionen" },
      { v: "Risiko", k: "Einstufung" },
    ],
    art: <ArtEtf />,
  },
  {
    tab: "depot",
    icon: <IconWallet size={22} />,
    title: "Depot-Tracking",
    tag: "Portfolio",
    short: "Positionen verwalten, Dividendenkalender & Projektion — automatisch gespeichert.",
    kicker: "Depot-Tracking",
    lead: "Verwalte deine ETF-Positionen, behalte den Dividendenkalender im Blick und projiziere die Entwicklung deines Depots in die Zukunft.",
    points: [
      { title: "Positionen verwalten", desc: "Bestände, Sparpläne und Werte an einem Ort." },
      { title: "Dividendenkalender", desc: "Monatliche Ausschüttungen über das Jahr verteilt sehen." },
      { title: "Automatisch gespeichert", desc: "Daten bleiben lokal bei dir — kein Konto nötig." },
    ],
    stats: [
      { v: "12 Mon.", k: "Kalender" },
      { v: "Auto", k: "Speichern" },
      { v: "Lokal", k: "Datenschutz" },
    ],
    art: <ArtDepot />,
  },
];

export function HomePage() {
  const { setTab } = useApp();
  const [detailTab, setDetailTab] = useState<TabId | null>(null);

  const detail = FEATURES.find((f) => f.tab === detailTab);
  if (detail) return <FeatureDetail feature={detail} onBack={() => setDetailTab(null)} onOpen={() => setTab(detail.tab)} />;

  return (
    <div className="home">
      <section className="hero">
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
              <button className="btn" onClick={() => setDetailTab("etf")}>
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
      </section>

      <div className="home-section-head">
        <h2 className="home-sec-title">Alles für deinen Finanzplan</h2>
        <p className="home-sec-sub">
          Fünf Module, die ineinandergreifen — von der ersten Sparrate bis zum Depot. Tippe auf eine Kachel für
          Details oder öffne das Tool direkt.
        </p>
      </div>

      <div className="feature-grid">
        {FEATURES.map((f) => (
          <article
            key={f.tab}
            className="feature-card"
            role="button"
            tabIndex={0}
            onClick={() => setDetailTab(f.tab)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setDetailTab(f.tab))}
          >
            <div className="fc-top">
              <div className="fc-icon">{f.icon}</div>
              <span className="fc-tag">{f.tag}</span>
            </div>
            <h3>{f.title}</h3>
            <p>{f.short}</p>
            <div className="fc-foot">
              <button
                className="fc-open"
                onClick={(e) => {
                  e.stopPropagation();
                  setTab(f.tab);
                }}
              >
                Direkt öffnen
                <IconArrowRight size={13} />
              </button>
              <span className="fc-more">
                Mehr erfahren
                <IconArrowRight size={12} />
              </span>
            </div>
          </article>
        ))}
      </div>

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
  );
}

function FeatureDetail({ feature, onBack, onOpen }: { feature: Feature; onBack: () => void; onOpen: () => void }) {
  return (
    <div className="home">
      <button className="detail-back" onClick={onBack}>
        <IconArrowRight size={14} />
        Zurück zur Übersicht
      </button>

      <div className="home-detail">
        <div className="detail-copy">
          <div className="detail-kicker">
            {feature.icon}
            {feature.kicker}
          </div>
          <h2>{feature.title}</h2>
          <p className="lead">{feature.lead}</p>

          <div className="detail-stats">
            {feature.stats.map((s) => (
              <div className="ds" key={s.k}>
                <div className="dv">{s.v}</div>
                <div className="dk">{s.k}</div>
              </div>
            ))}
          </div>

          <ul className="detail-points">
            {feature.points.map((p) => (
              <li key={p.title}>
                <span className="dp-icon">
                  <IconCheck size={13} />
                </span>
                <div>
                  <b>{p.title}</b>
                  <span>{p.desc}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="detail-actions">
            <button className="btn primary" onClick={onOpen}>
              Tool starten
              <IconArrowRight size={15} />
            </button>
            <button className="btn" onClick={onBack}>
              Andere Module
            </button>
          </div>
        </div>

        <div className="detail-art">{feature.art}</div>
      </div>
    </div>
  );
}
