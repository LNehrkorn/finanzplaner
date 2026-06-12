# Finanzplaner

Webbasiertes Finanztool. Seit Version 0.1 als Monorepo: **Kotlin/Ktor-Backend** + **React/TypeScript-Frontend**.

## Struktur

```
finanzplaner/
├─ backend/          Kotlin + Ktor (REST-API, Domain-/Finanzlogik)
│  └─ src/main/kotlin/com/finanzplaner/
│     ├─ Application.kt            Ktor-Bootstrap (Port 8081)
│     ├─ plugins/                  CORS, JSON, Routing
│     └─ simulation/              Portierte Simulationslogik (+ Tests)
├─ frontend/         React + TypeScript + Vite (Port 5173)
│  └─ src/
│     ├─ App.tsx                  Tab-Navigation
│     ├─ api.ts / types.ts        API-Client + Typen (spiegeln Kotlin-Modelle)
│     └─ tabs/                    SimulationTab (fertig) + Platzhalter
├─ legacy/           Alte Vanilla-JS-App (Referenz, weiterhin lauffähig)
└─ start.bat         Startet Backend + Frontend für die Entwicklung
```

## Starten (Entwicklung)

Doppelklick auf `start.bat` – öffnet Backend und Frontend in je einem Fenster
und den Browser auf http://localhost:5173.

Manuell:

```bash
# Terminal 1 – Backend
cd backend && ./gradlew run        # http://localhost:8081

# Terminal 2 – Frontend
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Vite reicht `/api/*` per Proxy ans Backend weiter – keine CORS-Probleme im Dev.

## API

| Methode | Pfad                      | Zweck                              |
|---------|---------------------------|------------------------------------|
| GET     | `/api/health`             | Healthcheck                        |
| GET     | `/api/simulation/defaults`| Standard-Eingabewerte              |
| POST    | `/api/simulation/calc`    | Simulation rechnen (Body: Input)   |

## Migrations-Roadmap (aus `legacy/`)

| Tab            | Quelle (legacy)                              | Status        |
|----------------|----------------------------------------------|---------------|
| Simulation     | `js/simulation/calculator.js`, `state/…`     | ✅ portiert    |
| Karriere       | `js/controllers/career-controller.js`, `data/salary-data.js` | offen |
| Cashflow       | `js/ui/budget-view.js`, `state/budget-state.js` | offen      |
| ETF-Empfehlung | `js/etf/engine.js`, `data/etf-database.js`, `data/region-data.js` | offen |

Vorgehen je Tab: Logik nach `backend/.../<feature>/` portieren (mit Test),
Endpoint in `plugins/Routing.kt` ergänzen, Tab-Komponente unter
`frontend/src/tabs/` bauen.

## Tests

```bash
cd backend && ./gradlew test
```
