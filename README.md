# Finanzplaner

Webbasiertes Finanztool als Monorepo: **Kotlin/Spring-Boot-Backend** + **React/TypeScript-Frontend**.

## Struktur

```
finanzplaner/
├─ backend/          Kotlin + Spring Boot 3 (REST-API, Domain-/Finanzlogik, Port 8081)
│  └─ src/main/kotlin/com/finanzplaner/
│     ├─ FinanzplanerApplication.kt   Bootstrap + CORS
│     ├─ simulation/                  Vermögens-Simulation (Monats-/Quartals-/Jahresschritte)
│     ├─ etf/                         ETF-Datenbank, Pläne, Empfehlungs-Engine, Regler-Grenzen
│     ├─ career/                      Gehaltsdaten + Brutto→Netto
│     └─ portfolio/                   Depot (JSON-Persistenz, Simulation, Dividenden-Kalender)
├─ frontend/         React + TypeScript + Vite (Port 5173), Struktur nach bulletproof-react
│  └─ src/
│     ├─ app/                         App-Shell (app.tsx) + geteilter Zustand (provider.tsx, Tab-Transfers)
│     ├─ features/                    simulation, career, cashflow, etf, depot
│     │  └─ <feature>/{api,components} API-Calls + Tab-Komponente je Feature
│     ├─ components/                  Icons, Form-Felder, UI-Bausteine (geteilt)
│     ├─ lib/                         API-Client (fetch-Wrapper)
│     ├─ types/                       Geteilte Typen (spiegeln Kotlin-Modelle)
│     └─ utils/                       Formatierung
└─ start.bat         Startet Backend + Frontend für die Entwicklung
```

## Starten (Entwicklung)

Doppelklick auf `start.bat` – öffnet Backend und Frontend in je einem Fenster
und den Browser auf http://localhost:5173.

Manuell:

```bash
# Terminal 1 – Backend
cd backend && ./gradlew bootRun     # http://localhost:8081

# Terminal 2 – Frontend
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Vite reicht `/api/*` per Proxy ans Backend weiter – keine CORS-Probleme im Dev.

## API

| Methode | Pfad                        | Zweck                                              |
|---------|-----------------------------|----------------------------------------------------|
| GET     | `/api/simulation/defaults`  | Standard-Eingabewerte                              |
| POST    | `/api/simulation/calc`      | Simulation rechnen (Monatsschritte bei ≤5 Jahren)  |
| GET     | `/api/etf/catalog`          | ETF-Universum (34 deutsche UCITS-ETFs)             |
| GET     | `/api/etf/bounds`           | Abbildbare Rendite-/Dividenden-Grenzen für Regler  |
| GET     | `/api/etf/plans`            | Vordefinierte Portfolio-Pläne inkl. Kennzahlen     |
| GET     | `/api/etf/regions`          | Regionen-Gruppen für den Detail-Modus              |
| GET     | `/api/etf/display-regions`  | Anzeige-Regionen (Farben/Ländercodes)              |
| POST    | `/api/etf/recommend`        | Individuelle ETF-Empfehlung (Einfach/Detail)       |
| GET     | `/api/career/jobs`          | Berufe inkl. Gehaltsstufen (brutto + netto)        |
| POST    | `/api/career/net`           | Brutto→Netto (Steuerklasse I, Näherung)            |
| GET/PUT | `/api/portfolio`            | Depot laden/speichern (`backend/data/portfolio.json`) |
| POST    | `/api/portfolio/simulate`   | Depot-Wachstum + 12-Monats-Auszahlungskalender     |

## Features

- **Simulation:** ETF + Tagesgeld, Etappen-Sparraten, Tagesgeld-Ziel, Ausschüttungen
  (Reinvest/Entnahme/Schwellen), Kapitalertragssteuer mit Pauschbetrag, Ziel-Vermögen,
  Meilensteine. Kurze Horizonte (≤5 J.) werden monatlich, mittlere (≤12 J.) quartalsweise geplottet.
- **Karriere:** Gehaltsstufen modellieren, Brutto→Netto, Transfer als Etappen in die Simulation.
- **Cashflow:** Einnahmen/Ausgaben mit Sankey-Diagramm, Sparraten-Transfer in die Simulation.
- **ETF-Empfehlung:** 6 kuratierte Pläne (1-ETF, 70/30, Tech-Satellit, Dividenden-Einkommen,
  ESG, Defensiv) mit in DE handelbaren ETFs; Einfach-/Detail-Modus mit Regionen-Optimierer.
  Rendite- und Dividenden-Regler sind auf das im ETF-Universum Abbildbare begrenzt
  (`/api/etf/bounds`). Kennzahlen lassen sich in die Simulation übernehmen.
- **Depot:** Eigene Positionen pflegen (aus Katalog oder frei), automatische Speicherung,
  Wachstums-Simulation und Dividenden-Auszahlungskalender je Monat.

## Tests

```bash
cd backend && ./gradlew test
```
