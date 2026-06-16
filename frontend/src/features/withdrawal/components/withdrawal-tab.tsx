import { WithdrawalSection } from "./withdrawal-section";
import { useApp } from "@/app/provider";
import { IconArrowRight, IconInfo, IconShield } from "@/components/icons";

/**
 * Eigenständiger Rentenlücke-/Entnahme-Tab. Übernimmt Endvermögen, Anspardauer und
 * Inflation aus dem letzten Simulationslauf (globaler Store) und lässt jeden Wert
 * manuell überschreiben. Ohne Simulationslauf führt ein leerer Zustand dorthin.
 */
export function WithdrawalTab() {
  const { simSnapshot, setTab } = useApp();
  const hasData = simSnapshot != null && simSnapshot.endCapital > 0;

  return (
    <div>
      <div className="page-head">
        <h2>Rentenlücke &amp; Entnahme</h2>
        <p>Wie weit trägt dein Vermögen im Ruhestand — und was fehlt zum Bedarf?</p>
      </div>

      {hasData ? (
        <>
          <div className="link-banner" role="status">
            <span className="lb-ic">
              <IconInfo size={16} />
            </span>
            <div className="lb-text">
              Werte aus deiner <strong>Simulation</strong> übernommen (Endvermögen, Anspardauer, Inflation) — du kannst
              sie hier jederzeit anpassen.
            </div>
            <button className="lb-jump" onClick={() => setTab("sim")} aria-label="Zur Simulation wechseln">
              Simulation öffnen
            </button>
          </div>

          <section className="panel wd-panel">
            <WithdrawalSection
              startCapital={simSnapshot.endCapital}
              yearsToRetirement={simSnapshot.yearsToRetirement}
              inflationRate={simSnapshot.inflationRate}
              realView={simSnapshot.realView}
            />
          </section>
        </>
      ) : (
        <section className="panel wd-empty">
          <div className="wd-empty-ic">
            <IconShield size={26} />
          </div>
          <h3>Noch keine Ausgangsbasis</h3>
          <p className="muted">
            Die Rentenlücke baut auf deinem prognostizierten Endvermögen auf. Lege zuerst in der Simulation deine
            Ansparphase fest — die Ergebnisse werden hier automatisch übernommen.
          </p>
          <button className="wd-jump-btn" onClick={() => setTab("sim")} aria-label="Zur Simulation wechseln">
            Zur Simulation
            <IconArrowRight size={16} />
          </button>
        </section>
      )}
    </div>
  );
}
