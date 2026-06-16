# Feature-Prompt: Mitarbeiteraktien (Employee Stock)

Dieser Prompt beschreibt das Feature "Mitarbeiteraktien" für Finext und kann direkt an einen Coding-Agenten (z. B. Claude Code) übergeben werden, um Backend (Kotlin/Spring) und Frontend (React/TS) umzusetzen.

## Kontext

Finext besteht aus den Modulen Karriere (Brutto/Netto via `CareerService.grossToNet`), Depot (`Portfolio`/`Holding`), Simulation (`SimulationInput`/`SimulationCalculator`) und Cashflow. Mitarbeiteraktien berühren alle drei: sie verändern das Netto (geldwerter Vorteil), erhöhen das Gesamtvermögen wie eine Depot-Position, und ihr Verkaufserlös fließt wahlweise in Depot, Tagesgeld oder Auszahlung — analog zur bestehenden Stage-Logik (`etfAmount`/`tgAmount`) der Simulation.

## Ziel

Der Nutzer kann ein Mitarbeiteraktienpaket erfassen (Betrag oder % vom Brutto), sieht die korrekte Netto-Auswirkung, das Paket erscheint im Gesamtvermögen, und er kann festlegen, wie und wann es verkauft wird und wohin der Erlös fließt — inklusive optionalem Arbeitgeber-Matching.

## Fachliche Anforderungen

**Zuteilung (Grant)**
Eingabe als Festbetrag pro Jahr (€) oder als Prozentsatz vom Brutto-Jahresgehalt; intern immer in einen Eurobetrag pro Periode (jährlich oder monatlich, je nach Turnus des Arbeitgebers) umgerechnet. Mehrere Zuteilungs-Turnusse müssen wählbar sein: einmalig, jährlich, oder monatlich anteilig.

**Netto-Auswirkung**
Die Zuteilung ist geldwerter Vorteil und in Deutschland grundsätzlich lohnsteuer- und sozialabgabenpflichtig. Das Netto-Gehalt aus `CareerService.grossToNet` muss für den Monat der Zuteilung um die Abgabenlast auf den Aktienwert reduziert werden. Vorschlag: optionaler Schalter "steuerfreier Vorteil nach §3 Nr. 39 EStG" mit konfigurierbarem Freibetrag (Default 2.000 €/Jahr, Stand 2024 — Wert sollte als Parameter und nicht hart codiert hinterlegt werden, da gesetzlich änderbar), der den steuerpflichtigen Anteil entsprechend mindert.

**Vermögens-Integration**
Das nicht verkaufte Aktienpaket zählt zum Gesamtvermögen wie eine Depot-Position (eigener Wert, eigene erwartete Rendite analog `Holding.expReturn`). Es muss in der Vermögensübersicht/Wealth-Chart separat ausweisbar sein (nicht nur als anonymer Teil des Depots), damit der Nutzer Konzentrationsrisiko erkennt.

**Verkaufsplan**
Konfigurierbares Verkaufsintervall (z. B. monatlich, quartalsweise, jährlich, oder "sofort bei Zuteilung") und Verkaufsanteil pro Ausführung (z. B. 100 % oder ein fester %-Satz des jeweils freien Bestands). Bei gevesteten/gesperrten Anteilen optional eine Sperrfrist (Vesting-Monate) vor dem ersten möglichen Verkauf — als optionales Feld, nicht zwingend für MVP.

**Verwendung des Verkaufserlöses**
Drei Zielkanäle, frei aufteilbar in Prozent (Summe = 100 %): in das ETF-Portfolio reinvestieren, in Tagesgeld legen, oder auszahlen (verlässt das modellierte Vermögen, zählt als Konsum/Entnahme). Der Nutzer muss eine beliebige Mischung einstellen können, nicht nur eine 100-%-Entscheidung.

**Arbeitgeber-Matching**
Optionaler Schalter mit Matching-Satz (z. B. AG zahlt zusätzlich 50 % des vom Mitarbeiter ins Programm gesteckten Betrags in weiteren Aktien) und optionalem Matching-Cap (max. €/Jahr oder max. % vom Brutto). Der Matching-Anteil erhöht das Aktienpaket zusätzlich, ohne das Netto des Mitarbeiters zu belasten (ggf. aber selbst wieder geldwerter Vorteil — gleiche Steuerlogik wie oben anwenden).

## Datenmodell-Vorschlag

Backend (Kotlin, neues Model + DTO, analog `Holding`/`JobLevel`):

```kotlin
data class EmployeeStockPlan(
    val id: String,
    val grantType: GrantType,          // FIXED_AMOUNT | PERCENT_OF_GROSS
    val grantValue: Double,            // € oder % je nach grantType
    val grantFrequency: GrantFrequency,// ONCE | MONTHLY | YEARLY
    val taxFreeAllowanceEnabled: Boolean = false,
    val taxFreeAllowanceAmount: Double = 2000.0, // §3 Nr. 39 EStG, konfigurierbar
    val vestingMonths: Int = 0,
    val sellIntervalMonths: Int,       // 0 = sofort bei Zuteilung
    val sellPercentPerEvent: Double,   // 0..100
    val allocPortfolioPct: Double,     // Summe mit den beiden folgenden = 100
    val allocTagesgeldPct: Double,
    val allocPayoutPct: Double,
    val employerMatchEnabled: Boolean = false,
    val employerMatchPercent: Double = 0.0,
    val employerMatchCapAnnual: Double? = null,
    val expReturn: Double = 7.0,       // erwartete Rendite des Pakets, analog Holding
)
```

Frontend (TS, in `frontend/src/types/index.ts` ergänzen, gespiegelt zum Backend-Model):

```typescript
export type GrantType = "fixedAmount" | "percentOfGross";
export type GrantFrequency = "once" | "monthly" | "yearly";

export interface EmployeeStockPlan {
  id: string;
  grantType: GrantType;
  grantValue: number;
  grantFrequency: GrantFrequency;
  taxFreeAllowanceEnabled: boolean;
  taxFreeAllowanceAmount: number;
  vestingMonths: number;
  sellIntervalMonths: number;
  sellPercentPerEvent: number;
  allocPortfolioPct: number;
  allocTagesgeldPct: number;
  allocPayoutPct: number;
  employerMatchEnabled: boolean;
  employerMatchPercent: number;
  employerMatchCapAnnual: number | null;
  expReturn: number;
}
```

## Berechnungslogik

Pro Simulationsmonat: (1) Zuteilung gemäß `grantFrequency` und `grantType` aus dem aktuellen Brutto ableiten, Arbeitgeber-Match addieren (inkl. Cap). (2) Steuerpflichtigen Anteil bestimmen (Zuteilungswert minus anteiligem Freibetrag, falls aktiv) und über die bestehende `grossToNet`-Logik in eine zusätzliche Abgabenlast umrechnen, die das Netto des Monats mindert. (3) Den Netto-Aktienwert dem Bestand des Pakets zubuchen, mit `expReturn` weiterwachsen lassen. (4) Bei Erreichen eines Verkaufsintervalls den definierten Anteil verkaufen und gemäß `allocPortfolioPct`/`allocTagesgeldPct`/`allocPayoutPct` aufteilen — Portfolio-Anteil erhöht eine Holding oder eine separate "Aktienerlös"-Position, Tagesgeld-Anteil erhöht den TG-Bestand der Simulation, Payout-Anteil verlässt das Modell vollständig.

## UI/UX-Integration

Naheliegend ein neuer Abschnitt im Career-Tab ("Mitarbeiteraktien") oder ein eigener Unterbereich im Depot-Tab, der die Eingabefelder aus dem Datenmodell abbildet (Toggle für AG-Match, Slider/Eingabefelder für die Drei-Wege-Allokation mit Live-Summenanzeige auf 100 %, analog zur bestehenden Allokations-UI im ETF-Tab). Das Paket muss als eigene, farblich abgesetzte Position in Wealth-Chart und Gesamtvermögens-Kennzahlen erscheinen, nicht im Depot-Total verschwinden.

## Offene Annahmen, die vor Umsetzung zu klären sind

Ob der Freibetrag nach §3 Nr. 39 EStG überhaupt im MVP berücksichtigt werden soll oder das Modell vereinfacht (volle Steuerpflicht) startet; ob Vesting-Sperrfristen für den ersten Wurf nötig sind oder erst später; ob das Arbeitgeber-Match selbst der gleichen Steuerlogik unterliegt oder vereinfacht steuerfrei modelliert wird.

## Akzeptanzkriterien

Ein Nutzer kann ein Aktienpaket per Betrag oder % vom Brutto anlegen; das Netto-Gehalt in Cashflow/Simulation sinkt im Zuteilungsmonat um die korrekt berechnete Abgabenlast; der Paketwert erscheint sichtbar im Gesamtvermögen und wächst mit der hinterlegten Rendite; bei Erreichen des Verkaufsintervalls wird der Erlös gemäß der eingestellten Drei-Wege-Aufteilung verbucht; ist AG-Matching aktiviert, erhöht sich das Paket zusätzlich um den Matching-Betrag unter Beachtung des Caps.
