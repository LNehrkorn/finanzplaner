# Projekt-Verbesserungs-Prompt: Finext — MySQL-Persistenz, saubere Architektur, Layout-Konsistenz

Dieser Prompt ist direkt an einen Coding-Agenten (Claude Code) übergebbar. Er beschreibt die identifizierten Schwachstellen und die umzusetzenden Verbesserungen für **Finext** (Kotlin/Spring-Boot-Backend, React/TS/Vite-Frontend). Ziel: das Tool von dateibasierter Einzelnutzer-Persistenz auf eine **MySQL-Datenbank** heben, das Backend in eine **saubere Controller→Service→Repository-Architektur** mit Spring Data JPA überführen, das Frontend konsequent nach **bulletproof-react** aufräumen und die **Design-/Fullscreen-Konsistenz** herstellen.

Arbeite in klar abgegrenzten Phasen. Nach jeder Phase: Build grün (`./gradlew build`, `npm run build`) und bestehende Tests laufen lassen. Keine Phase brechen, bevor die vorige verifiziert ist.

---

## Teil A — Identifizierte Fehler & Schwachstellen (Ist-Zustand)

Diese Punkte sind im aktuellen Code belegt und sollen behoben werden:

**Backend / Persistenz**
1. **Keine Datenbank.** `PortfolioRepository` (`backend/src/main/kotlin/com/finanzplaner/repository/PortfolioRepository.kt`) schreibt das gesamte Depot als eine JSON-Datei (`data/portfolio.json`) mit `synchronized`-Block. Nicht transaktionssicher, nicht mehrbenutzerfähig, kein Query, kein Constraint, Datenverlust bei parallelem Zugriff/Absturz.
2. **Stammdaten hartkodiert.** ETF-Katalog (58 ETFs in `EtfRepository.kt`), Jobs/Gehälter (`CareerRepository.kt`), Regionen (`RegionRepository.kt`), ETF-Pläne (`EtfPlanRepository.kt`) liegen als statische Kotlin-Listen im Code. Jede Datenpflege erfordert Recompile/Deploy.
3. **Fehlende Dependencies.** `build.gradle.kts` enthält nur `spring-boot-starter-web` + Jackson. Kein JPA, kein JDBC-Treiber, keine Migration, keine `spring-boot-starter-validation`.
4. **Keine Server-seitige Validierung.** DTOs (`dto/*.kt`) haben keine `jakarta.validation`-Annotationen; Controller verlassen sich auf wohlgeformte Eingaben.
5. **Doku-Drift.** `WithdrawalController` existiert, fehlt aber komplett in der API-Tabelle der `README.md`. Die README-Struktur beschreibt zudem ein Backend-Package-Layout (`simulation/`, `etf/`, `career/`, `portfolio/`), das **nicht** dem realen Layout (`controller/`, `service/`, `repository/`, `model/`, `dto/`, `config/`) entspricht.

**Frontend / State**
6. **God-Context.** `frontend/src/app/provider.tsx` (~340 Zeilen) hält UI-State, Server-Defaults, Tool-Verlinkungen und Persistenz in einem einzigen Context. Jede Änderung re-rendert breit; verletzt Single-Responsibility und bulletproof-react (Feature-State gehört näher ans Feature).
7. **localStorage als Datenhaltung ohne Schema/Versionierung.** Alles (`finext-career`, `finext-budget`, `finext-etfUi`, `finext-netcalc`, `finext-siminput`, Links) wird unvalidiert serialisiert. Ändert sich eine Struktur, brechen alte Browserstände zur Laufzeit (kein Migrations-/Versionsfeld, kein zod-`parse`).
8. **Manuelle ID-Vergabe als Kollisionsquelle.** Globaler `idCounter` + `ensureIdAbove()` in `provider.tsx` rekonstruiert IDs aus geladenem localStorage. Fragil sobald Daten serverseitig (mit eigenen IDs) kommen — doppelter Wahrheitsbegriff für IDs.
9. **Tool-Verlinkung über Mirror-Effekte.** Verknüpfungen (Brutto-Netto→Cashflow via `linkNetToCashflow`, Cashflow/Career→Simulation via `linkSource`, Simulation→Rentenlücke via `simSnapshot`) sind als `useEffect`-Spiegelungen implementiert, die andere States schreiben. Risiko von Update-Schleifen und unklarem Single-Source-of-Truth; schwer testbar.
10. **Kein Server-State-Layer.** Kein react-query/TanStack Query: API-Daten (Defaults, Katalog, Bounds) werden imperativ in `useEffect` geladen, ohne Caching, Retry, Loading-/Error-Konvention. Sobald echte CRUD-Calls (DB) dazukommen, wächst dieser Mangel zum Problem.

**Design / Layout**
11. **Fullscreen-Breiteninkonsistenz.** `.home` ist `max-width: 1180px` zentriert (`styles.css:272`), aber `.content-inner` der Tool-Tabs hat **keine** `max-width` (`styles.css:1456`). Auf 1440p/4K laufen Charts und Karten der Tools voll ins Leere, während die Startseite zentriert bleibt → uneinheitliche Inhaltsbreite, lockere Komposition auf großen Schirmen.
12. **Monolithisches Stylesheet.** `styles.css` = 1817 Zeilen ohne Token-Schicht/Module; Layout-Maße (rail-Breite, Content-Breite) sind teils als Magic Numbers statt durchgängig als CSS-Variablen geführt.

---

## Teil B — Umsetzung in Phasen

### Phase 1 — Layout-/Design-Konsistenz (risikoarm, zuerst)

Ziel: einheitliche Inhaltsbreite über Startseite und alle Tool-Tabs, mit kontrollierter Full-Width-Ausnahme für breite Visualisierungen.

- In `styles.css` `:root` zentrale Layout-Variablen einführen/konsolidieren:
  ```css
  --rail-w: 72px;            /* existiert bereits */
  --rail-w-open: 248px;      /* existiert bereits */
  --content-max: 1280px;     /* NEU: einheitliche Inhaltsbreite Home + Tools */
  ```
- `.content-inner` bekommt `max-width: var(--content-max); margin-inline: auto;` — identisch zur Logik von `.home`. `.home`s eigene `max-width: 1180px` auf `var(--content-max)` vereinheitlichen (oder bewusst beibehalten, dann als Variable, nicht als Magic Number).
- **Opt-in Full-Bleed:** Utility-Klasse `.fluid` (`max-width: none`) für Tools, die echte volle Breite brauchen (z. B. Welt-Karte im ETF-Tab, breite Charts). Tab-Komponenten setzen diese nur bewusst.
- Verifizieren bei 1280, 1440 und 1920+ Breite: Inhalt zentriert, gleiche Ränder über alle Tabs; `tab-backdrop` weiterhin korrekt hinter dem Content.

### Phase 2 — Backend: MySQL + JPA + Flyway einziehen

**2.1 Dependencies** (`backend/build.gradle.kts`):
```kotlin
implementation("org.springframework.boot:spring-boot-starter-data-jpa")
implementation("org.springframework.boot:spring-boot-starter-validation")
implementation("org.flywaydb:flyway-core")
implementation("org.flywaydb:flyway-mysql")
runtimeOnly("com.mysql:mysql-connector-j")
// Phase 5 (optional, erst wenn Auth gewünscht):
// implementation("org.springframework.boot:spring-boot-starter-security")
testImplementation("com.h2database:h2") // schnelle Repository-/Service-Tests
```

**2.2 Konfiguration** (`application.properties`, Werte via Umgebungsvariablen, keine Secrets im Repo):
```properties
spring.datasource.url=jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:finext}?useSSL=false&serverTimezone=UTC
spring.datasource.username=${DB_USER:finext}
spring.datasource.password=${DB_PASSWORD:finext}
spring.jpa.hibernate.ddl-auto=validate   # Schema gehört Flyway, nicht Hibernate
spring.jpa.open-in-view=false
spring.flyway.enabled=true
```
Dazu ein `docker-compose.yml` (MySQL 8) im Projektroot für lokale Entwicklung, plus Eintrag in `start.bat`/README.

**2.3 Schema via Flyway** unter `backend/src/main/resources/db/migration/`:
- `V1__schema.sql` — Tabellen (siehe Datenmodell unten).
- `V2__seed_reference_data.sql` — **Stammdaten** (ETF-Katalog, Jobs/Gehaltsstufen, Regionen, ETF-Pläne) als Seed. Empfehlung: Stammdaten in die DB als Referenzdaten via Flyway-Seed migrieren (eine Quelle, ohne Recompile pflegbar). Die bestehenden Kotlin-Listen einmalig in INSERTs überführen; danach `EtfRepository`/`CareerRepository`/`RegionRepository`/`EtfPlanRepository` auf JPA-Repositories umstellen, die aus der DB lesen. Die identische API nach außen behalten (Methodensignaturen wie `findAll()`, `byTicker()`), damit die Services unverändert bleiben.

**2.4 Datenmodell (Entitäten/Tabellen):**
- `user` — `id, email, display_name, created_at` (für Phase 5; in Phase 2 genügt **eine** Default-Zeile „local user“, damit das Schema mehrbenutzerfähig ist, ohne schon Auth zu erzwingen).
- `etf_catalog` — `id, ticker(unique), isin, name, accumulating, ter, dividend_yield, exp_return, holdings_count, description`; dazu `etf_region_weight (etf_id, region_code, weight_pct)` und `etf_payout_month (etf_id, month)` für die heute verschachtelten Maps/Listen.
- `etf_plan` — Stammdaten der kuratierten Pläne + Verknüpfungstabelle Plan↔ETF mit Gewichtung.
- `region` — `code, label, color, country_codes`.
- `job` / `job_level` — Beruf + Gehaltsstufen (brutto/netto).
- `portfolio` — `id, user_id(fk), name, updated_at`; `holding` — `id, portfolio_id(fk), etf_id(fk nullable für freie Position), ticker, name, amount, exp_return, …`. Ersetzt `portfolio.json`.
- `scenario` — `id, user_id(fk), name, created_at, payload JSON` für `SimulationInput` (komplexe, sich entwickelnde Struktur → JSON-Spalte statt 30 Einzelspalten; Validierung im Service).
- `cashflow_profile` — `id, user_id(fk), payload JSON` (Budget: Einnahmen/Ausgaben).
- `career_state` / `net_calc` — analog je `user_id`, Payload als JSON oder Spalten, je nach Stabilität der Struktur.

Richtlinie: **stabile, abfragbare Stammdaten relational** (ETFs, Jobs, Regionen); **volatile UI-/Eingabe-Zustände als JSON-Spalte** an einer `user`-bezogenen Zeile — pragmatisch, vermeidet Übernormalisierung der sich noch ändernden Tool-Eingaben.

**2.5 Architektur strikt halten:** `@RestController` (nur HTTP/DTO-Mapping) → `@Service` (Geschäftslogik, Transaktionen via `@Transactional`) → `@Repository`/`JpaRepository` (nur Datenzugriff). Keine Entitäten über die Controller-Grenze leaken — Mapping Entity↔DTO im Service. Bestehende Service-Tests (`src/test/kotlin/.../service/*Test.kt`) müssen grün bleiben; Repository-Schicht gegen H2 testen.

### Phase 3 — Backend: Persistenz umstellen

- `PortfolioRepository` (JSON-Datei) durch JPA-`PortfolioRepository`/`HoldingRepository` ersetzen. `PortfolioService` auf DB-Persistenz mit `@Transactional` umstellen. Einmalige Migration vorhandener `data/portfolio.json` in die DB (kleines Startup-Runner-Skript oder dokumentierter manueller Import).
- Neue CRUD-Endpunkte für persistierte Nutzerzustände, die heute nur im Frontend-localStorage leben: Szenario speichern/laden, Cashflow-Profil, Career-State. Damit wird **das Backend zur Single Source of Truth**; localStorage degradiert zum reinen Cache/Offline-Fallback.
- DTO-Validierung mit `jakarta.validation` (`@Valid`, `@Positive`, `@Size`, …) an allen schreibenden Endpunkten.

### Phase 4 — Frontend: bulletproof-react aufräumen & Server-State

- **Server-State von UI-State trennen.** TanStack Query (react-query) einführen für alle API-Calls (Katalog, Bounds, Defaults, Portfolio, Szenarien). Loading/Error/Caching/Retry zentralisiert; `useEffect`-Fetches in `provider.tsx` entfernen.
- **God-Context entflechten.** `provider.tsx` auf das reduzieren, was wirklich global ist (Theme, aktiver Tab, evtl. aktiver `userId`). Feature-eigenen State (career, budget, etfUi, netCalc) in die jeweiligen `features/<feature>/` verschieben (lokaler Store/Hook pro Feature, z. B. leichtgewichtig mit **Zustand**), gemäß bulletproof-react.
- **zod-Validierung** für alle API-Antworten und für aus localStorage geladene Daten (`schema.safeParse`), inkl. **Versionsfeld** + Migrationsfunktion für persistierte Zustände → behebt Punkt 7.
- **IDs vom Server.** Sobald Entitäten aus der DB kommen, IDs serverseitig vergeben; den frontendseitigen `idCounter`/`ensureIdAbove`-Mechanismus nur noch für rein lokale, nicht-persistierte Listen nutzen oder durch `crypto.randomUUID()` ersetzen → behebt Punkt 8.
- **Tool-Verlinkung explizit machen.** Die `useEffect`-Mirror-Logik (linkNet, linkSource, simSnapshot) in benannte, getestete Funktionen/Selektoren überführen (eine Richtung, klarer Owner je Wert), statt gegenseitiger Effekt-Spiegelung → behebt Punkt 9. Verhalten unverändert lassen (Brutto-Netto→Cashflow, Cashflow/Career→Simulation, Simulation→Rentenlücke).

### Phase 5 — Auth/Multi-User (optional, klar abgegrenzt)

Empfehlung: Da Finext heute ein lokales Einzelnutzer-Tool ist, **kein Auth-Zwang im MVP**. Aber das Schema von Beginn an mehrbenutzerfähig anlegen (`user`-Tabelle + `user_id`-FKs, Phase 2). Auth als eigene, spätere Phase: dann `spring-boot-starter-security` + sessions- oder JWT-basiertes Login, Frontend-Auth-Guard nach bulletproof-react (`features/auth`, geschützte Routen). Bis dahin arbeitet alles gegen einen festen Default-User.

### Phase 6 — README & Doku angleichen

`README.md` neu strukturieren, am realen Stand ausgerichtet:
- **Architektur**-Abschnitt: reales Backend-Layout (`config/`, `controller/`, `service/`, `repository/`, `model/`, `dto/`) **plus** DB-Schicht (JPA, Flyway). Frontend-Layout nach bulletproof-react (`app/`, `features/<feature>/{api,components,…}`, `lib/`, `types/`, `utils/`) inkl. Server-State (react-query) und Feature-Stores.
- **Datenbank**-Abschnitt: ER-Überblick der Entitäten, `docker-compose up` für MySQL, benötigte Umgebungsvariablen (`DB_HOST`, `DB_USER`, …), Flyway-Migrations-Hinweis (`db/migration`).
- **API-Tabelle** vervollständigen: fehlenden `WithdrawalController`/`/api/withdrawal/*` ergänzen, neue CRUD-Endpunkte (Szenario/Cashflow/Career) aufnehmen.
- **Setup/Start**: `start.bat`-Ablauf inkl. MySQL-Container und Migrationen dokumentieren.

---

## Akzeptanzkriterien

- MySQL läuft via `docker-compose`; `./gradlew bootRun` migriert mit Flyway sauber von leerer DB hoch; `ddl-auto=validate` meckert nicht.
- Depot, Szenarien, Cashflow- und Career-Zustände werden in MySQL persistiert und überleben einen Neustart **ohne** `data/portfolio.json`.
- ETF-/Job-/Regionen-Stammdaten kommen aus der DB (Flyway-Seed); Pflege ohne Recompile möglich; Services/Endpunkte verhalten sich funktional unverändert.
- Alle schreibenden Endpunkte validieren Eingaben serverseitig (`jakarta.validation`).
- Frontend lädt Serverdaten über react-query; `provider.tsx` enthält nur noch echten Global-State; Feature-State liegt in den Features; localStorage-Daten werden via zod inkl. Version geparst.
- Inhaltsbreite ist über Startseite und alle Tool-Tabs identisch (`--content-max`), mit bewusster `.fluid`-Ausnahme für breite Visualisierungen; auf 1920px+ kein „auseinanderlaufendes“ Layout mehr.
- Bestehende Backend-Service-Tests grün; neue Repository-Tests (H2) und mindestens ein Integrationstest für Portfolio-CRUD vorhanden.
- `README.md` spiegelt das reale Backend-/Frontend-Layout, die DB-Schicht und die vollständige API-Tabelle wider.

## Vor Umsetzung zu klären

- Auth im MVP gewünscht (Phase 5 jetzt) oder vorerst fester Default-User?
- Volatile Tool-Zustände (SimInput, Budget, Career) als JSON-Spalte (schnell, flexibel) oder voll relational (abfragbar, mehr Aufwand)?
- Single-Source-of-Truth: localStorage als reiner Offline-Cache hinter dem Backend, oder Backend strikt führend mit localStorage nur für Theme/UI?
