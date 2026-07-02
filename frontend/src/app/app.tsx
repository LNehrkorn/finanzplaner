import { AppProvider, useApp, type TabId } from "./provider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TabBackdrop } from "@/components/tab-backdrop";
import { IconBriefcase, IconChart, IconFlow, IconHome, IconLogo, IconMoon, IconShield, IconSun, IconTransfer } from "@/components/icons";
import { HomePage } from "@/features/home/components/home-page";
import { SimulationTab } from "@/features/simulation/components/simulation-tab";
import { CareerTab } from "@/features/career/components/career-tab";
import { NetCalcTab } from "@/features/career/components/netcalc-tab";
import { CashflowTab } from "@/features/cashflow/components/cashflow-tab";
import { EtfTab } from "@/features/etf/components/etf-tab";
import { DepotTab } from "@/features/depot/components/depot-tab";
import { WithdrawalTab } from "@/features/withdrawal/components/withdrawal-tab";

// Chronologischer Planungsfluss: Einkommen → Budget → Anlage → Simulation → Rentenlücke → Depot.
const TABS: { id: TabId; icon: React.ReactNode; label: string }[] = [
  { id: "home", icon: <IconHome size={18} />, label: "Start" },
  { id: "career", icon: <IconBriefcase size={18} />, label: "Karriere" },
  { id: "netcalc", icon: <IconTransfer size={18} />, label: "Brutto-Netto" },
  { id: "cashflow", icon: <IconFlow size={18} />, label: "Cashflow" },
  { id: "sim", icon: <IconChart size={18} />, label: "Simulation" },
  { id: "withdrawal", icon: <IconShield size={18} />, label: "Rentenlücke" },
  // ponytail: etf & depot bewusst aus der Nav entfernt, Render/Routing bleiben — Re-Aktivierung = eine Zeile zurück.
];

// Tabs, die bewusst die volle Content-Breite nutzen (Full-Bleed statt --content-max).
const FLUID_TABS = new Set<TabId>([]);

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
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              aria-label={t.label}
            >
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
        <div className={`content-inner${FLUID_TABS.has(tab) ? " fluid" : ""}`} key={tab}>
          <ErrorBoundary label={TABS.find((t) => t.id === tab)?.label}>
            {tab === "home" && <HomePage />}
            {tab === "sim" && <SimulationTab />}
            {tab === "career" && <CareerTab />}
            {tab === "netcalc" && <NetCalcTab />}
            {tab === "cashflow" && <CashflowTab />}
            {tab === "etf" && <EtfTab />}
            {tab === "withdrawal" && <WithdrawalTab />}
            {tab === "depot" && <DepotTab />}
          </ErrorBoundary>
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
