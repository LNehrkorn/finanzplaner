# So arbeite ich mit Coding-Agents

Dieses Projekt ist mit Claude Code als Coding-Agent entstanden. Mein Ablauf folgt immer denselben fünf Schritten.

## 1. Spezifikation

Jedes größere Feature beschreibe ich vorab als Markdown-Spezifikation: Kontext im bestehenden Code, Ziel, fachliche Anforderungen, Vorschlag für das Datenmodell und offene Fragen. Die Spezifikation ist so geschrieben, dass ein Agent sie direkt umsetzen kann.

Beispiel: [specs/mitarbeiteraktien.md](specs/mitarbeiteraktien.md) (Mitarbeiteraktien mit Netto-Auswirkung, Verkaufsplan und Arbeitgeber-Matching).

## 2. Kontext für den Agenten

- **CLAUDE.md:** Arbeitsregeln für den Agenten im Projekt (Sprache, Stil, wie er antworten soll).
- **Wissensgraph der Codebasis (graphify):** Statt den ganzen Code zu lesen, fragt der Agent den Graphen gezielt ab (`graphify query`, `graphify path`, `graphify explain`) und aktualisiert ihn nach Änderungen (`graphify update .`).

Beide liegen nur lokal und sind deshalb nicht in diesem Repository.

## 3. Umsetzung durch den Agenten

Claude Code setzt die Spezifikation im Backend (Kotlin, Spring Boot) und im Frontend (React, TypeScript) um.

## 4. Tests und CI als Qualitätsgate

Die Rechenlogik ist mit 55 Unit-Tests abgesichert. Jeder Push läuft über GitHub Actions (Build und Tests), siehe [.github/workflows/ci.yml](../.github/workflows/ci.yml).

## 5. Review und Merge

Bevor etwas in den Hauptzweig geht, prüfe ich den generierten Code selbst.
