import { AppProvider, useApp, type TabId } from "./state";
import { IconBriefcase, IconChart, IconFlow, IconGlobe, IconLogo, IconWallet } from "./icons";
import { SimulationTab } from "./tabs/SimulationTab";
import { CareerTab } from "./tabs/CareerTab";
import { CashflowTab } from "./tabs/CashflowTab";
import { EtfTab } from "./tabs/EtfTab";
import { DepotTab } from "./tabs/DepotTab";

const TABS: { id: TabId; icon: React.ReactNode; label: string }[] = [
  { id: "sim", icon: <IconChart size={17} />, label: "Simulation" },
  { id: "career", icon: <IconBriefcase size={17} />, label: "Karriere" },
  { id: "cashflow", icon: <IconFlow size={17} />, label: "Cashflow" },
  { id: "etf", icon: <IconGlobe size={17} />, label: "ETF-Empfehlung" },
  { id: "depot", icon: <IconWallet size={17} />, label: "Depot" },
];

function Shell() {
  const { tab, setTab } = useApp();

  return (
    <div className="app">
      <nav className="rail">
        <div className="brand">
          <div className="logo">
            <IconLogo size={20} />
          </div>
          <div>
            <h1>Finanzplaner</h1>
            <p>Vermögen planen &amp; simulieren</p>
          </div>
        </div>

        <div className="rail-nav">
          {TABS.map((t) => (
            <button key={t.id} className={`tab-btn ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="rail-foot">Vereinfachte Schätzungen — keine Anlageberatung.</div>
      </nav>

      <main className="content">
        {tab === "sim" && <SimulationTab />}
        {tab === "career" && <CareerTab />}
        {tab === "cashflow" && <CashflowTab />}
        {tab === "etf" && <EtfTab />}
        {tab === "depot" && <DepotTab />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
