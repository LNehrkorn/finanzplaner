import { AppProvider, useApp, type TabId } from "./provider";
import { TabBackdrop } from "@/components/tab-backdrop";
import { IconBriefcase, IconChart, IconFlow, IconGlobe, IconHome, IconLogo, IconMoon, IconSun, IconWallet } from "@/components/icons";
import { HomePage } from "@/features/home/components/home-page";
import { SimulationTab } from "@/features/simulation/components/simulation-tab";
import { CareerTab } from "@/features/career/components/career-tab";
import { CashflowTab } from "@/features/cashflow/components/cashflow-tab";
import { EtfTab } from "@/features/etf/components/etf-tab";
import { DepotTab } from "@/features/depot/components/depot-tab";

const TABS: { id: TabId; icon: React.ReactNode; label: string }[] = [
  { id: "home", icon: <IconHome size={18} />, label: "Start" },
  { id: "sim", icon: <IconChart size={18} />, label: "Simulation" },
  { id: "career", icon: <IconBriefcase size={18} />, label: "Karriere" },
  { id: "cashflow", icon: <IconFlow size={18} />, label: "Cashflow" },
  { id: "etf", icon: <IconGlobe size={18} />, label: "ETF-Empfehlung" },
  { id: "depot", icon: <IconWallet size={18} />, label: "Depot" },
];

function Shell() {
  const { tab, setTab, theme, toggleTheme } = useApp();
  const dark = theme === "dark";

  return (
    <div className="app">
      <nav className="rail">
        <div className="brand">
          <div className="logo">
            <IconLogo size={21} />
          </div>
          <div className="brand-text">
            <h1>Finext</h1>
            <p>Klarheit für dein Vermögen</p>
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

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={dark ? "Helles Design aktivieren" : "Dunkles Design aktivieren"}
          aria-pressed={dark}
        >
          {dark ? <IconSun size={18} /> : <IconMoon size={18} />}
          <span>{dark ? "Helles Design" : "Dunkles Design"}</span>
        </button>

        <div className="rail-foot">Vereinfachte Schätzungen —<br />keine Anlageberatung.</div>
      </nav>

      <main className="content">
        <TabBackdrop tab={tab} />
        <div className="content-inner" key={tab}>
          {tab === "home" && <HomePage />}
          {tab === "sim" && <SimulationTab />}
          {tab === "career" && <CareerTab />}
          {tab === "cashflow" && <CashflowTab />}
          {tab === "etf" && <EtfTab />}
          {tab === "depot" && <DepotTab />}
        </div>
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
