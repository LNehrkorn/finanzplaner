# Finext · Finanzplaner

Webbasiertes Finanztool für die private Finanzplanung: Vermögenssimulation, Brutto-Netto-Rechner,
Cashflow-Analyse, ETF-Empfehlung, Depot-Tracking und Entnahmephase in einer Anwendung.
Monorepo mit **Kotlin/Spring-Boot-Backend** und **React/TypeScript-Frontend**.

[![CI](https://github.com/LNehrkorn/finanzplaner/actions/workflows/ci.yml/badge.svg)](https://github.com/LNehrkorn/finanzplaner/actions/workflows/ci.yml)

**Technik:** Kotlin · Spring Boot 3 · Spring Data JPA · Bean Validation · Flyway · H2 · React · TypeScript · Vite · Recharts · Docker · GitHub Actions

## Highlights

- **Klare Schichten im Backend:** Controller (nur HTTP und DTO-Mapping), Services (Fachlogik), Repositories (Stammdaten über JPA)
- **Fachlogik aus dem deutschen Steuer- und Sozialversicherungsrecht:** Brutto-Netto mit Beitragsbemessungsgrenzen,
  Kapitalertragsteuer mit Sparer-Pauschbetrag, Entnahmephase und Rentenlücke
- **55 Unit-Tests** für die Rechenlogik, Build und Tests laufen bei jedem Push über GitHub Actions
- **Ein Container für alles:** Multi-Stage-Dockerfile baut das Frontend und liefert es über Spring Boot mit aus

## Entstehung

Privates Projekt, entwickelt mit Claude Code als Pair-Programmer.

## So arbeite ich mit Agents

Spezifikation in Markdown → Claude Code mit Projektkontext → Tests und CI als Qualitätsgate → Review und Merge.
Ablauf im Detail und eine echte Feature-Spezifikation: [docs/agentic-workflow.md](docs/agentic-workflow.md)

## Mit Docker starten

```bash
docker build -t finanzplaner .
docker run -p 8081:8081 finanzplaner   # http://localhost:8081
```

## Struktur

```
finanzplaner/
├─ backend/          Kotlin + Spring Boot 3 (REST-API, Domain-/Finanzlogik, Port 8081)
│  └─ src/main/kotlin/com/finanzplaner/
│     ├─ FinanzplanerApplication.kt   Bootstrap
│     ├─ config/                      CORS (WebConfig)
│     ├─ controller/                  REST-Endpunkte (nur HTTP/DTO-Mapping)
│     ├─ service/                     Geschäftslogik
│     ├─ repository/                  Stammdaten-Saat + DB-gestützte Fach-Repos + Seeder
│     ├─ persistence/                 JPA-Entitäten + Spring-Data-Repos (Stammdaten)
│     ├─ model/                       Domänenmodelle
│     └─ dto/                         Request-/Response-DTOs (validiert)
├─ frontend/         React + TypeScript + Vite (Port 5173), Struktur nach bulletproof-react
│  └─ src/
│     ├─ app/                         App-Shell (app.tsx) + geteilter Zustand (provider.tsx, Tab-Transfers)
│     ├─ features/                    simulation, career, cashflow, etf, withdrawal, depot
│     │  └─ <feature>/{api,components} API-Calls + Tab-Komponente je Feature
│     ├─ components/                  Icons, Form-Felder, UI-Bausteine (geteilt)
│     ├─ lib/                         API-Client (fetch-Wrapper)
│     ├─ types/                       Geteilte Typen (spiegeln Kotlin-Modelle)
│     └─ utils/                       Formatierung
└─ start.bat         Startet Backend + Frontend für die Entwicklung
```

## Daten

- **Stammdaten** (ETF-Katalog, Pläne, Regionen, Berufe) liegen in einer eingebetteten
  **H2-Datei-DB** (`backend/data/finext`), nicht hartkodiert. Beim Start füllt der
  `ReferenceDataSeeder` leere Tabellen aus den kuratierten Saat-Objekten (`repository/*Seed`);
  danach in der DB pflegbar. Kein externer DB-Server nötig.
- **Nutzereingaben** (Karriere, Cashflow, ETF-UI, Brutto-Netto, Simulations-Eingaben, Depot)
  bleiben rein im **Browser** (`localStorage`). Login + serverseitiges Speichern ist für später
  geplant; dann wandert die DB auf MySQL.

## Starten (Entwicklung)

Doppelklick auf `start.bat` – öffnet Backend und Frontend in je einem Fenster
und den Browser auf http://localhost:5173.

Manuell:

```bash
# Terminal 1 – Backend (legt die H2-DB beim ersten Start selbst an)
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
| GET     | `/api/etf/catalog`          | ETF-Universum (71 deutsche UCITS-ETFs, aus DB)     |
| GET     | `/api/etf/bounds`           | Abbildbare Rendite-/Dividenden-Grenzen für Regler  |
| GET     | `/api/etf/plans`            | Vordefinierte Portfolio-Pläne inkl. Kennzahlen     |
| GET     | `/api/etf/regions`          | Regionen-Gruppen für den Detail-Modus              |
| GET     | `/api/etf/display-regions`  | Anzeige-Regionen (Farben/Ländercodes)              |
| POST    | `/api/etf/recommend`        | Individuelle ETF-Empfehlung (Einfach/Detail)       |
| GET     | `/api/career/jobs`          | Berufe inkl. Gehaltsstufen (brutto + netto)        |
| POST    | `/api/career/net`           | Brutto→Netto (Steuerklasse I, Näherung)            |
| GET     | `/api/withdrawal/defaults`  | Standard-Eingabewerte für die Rentenlücke          |
| POST    | `/api/withdrawal/calc`      | Rentenlücke / Entnahmephase rechnen                |
| POST    | `/api/portfolio/simulate`   | Depot-Wachstum + 12-Monats-Auszahlungskalender (Depot im Body, zustandslos) |

## Features

- **Simulation:** ETF + Tagesgeld, Etappen-Sparraten, Tagesgeld-Ziel, Ausschüttungen
  (Reinvest/Entnahme/Schwellen), Kapitalertragssteuer mit Pauschbetrag, Ziel-Vermögen,
  Meilensteine. Kurze Horizonte (≤5 J.) werden monatlich, mittlere (≤12 J.) quartalsweise geplottet.
- **Karriere:** Gehaltsstufen modellieren, Brutto→Netto, Transfer als Etappen in die Simulation.
- **Cashflow:** Einnahmen/Ausgaben mit Sankey-Diagramm, Sparraten-Transfer in die Simulation.
- **ETF-Empfehlung:** 12 kuratierte Pläne (u. a. 1-ETF, 70/30, Tech-Satellit, Dividenden-Einkommen,
  ESG, Defensiv) mit in DE handelbaren ETFs; Einfach-/Detail-Modus mit Regionen-Optimierer.
  Rendite- und Dividenden-Regler sind auf das im ETF-Universum Abbildbare begrenzt
  (`/api/etf/bounds`). Kennzahlen lassen sich in die Simulation übernehmen.
- **Rentenlücke:** Entnahmephase rechnen — Kapitalbedarf, Entnahmerate und Reichweite des Depots.
- **Depot:** Eigene Positionen pflegen (aus Katalog oder frei), lokale Speicherung im Browser,
  Wachstums-Simulation und Dividenden-Auszahlungskalender je Monat.

## Tests

```bash
cd backend && ./gradlew test
```
