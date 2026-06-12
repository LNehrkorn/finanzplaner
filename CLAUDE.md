## Persönlicher Kontext

### Nutzer
- **Name:** Lukas Nehrkorn
- **Email:** lukas.nehrkorn@gmail.com
- **Hintergrund:** Software / Tech

### Laufende Projekte
- **Finanztool:** Entwicklung eines umfänglichen, webbasierten Finanztools (Hauptprojekt in diesem Ordner)

### Tech-Stack & Tools
- **Frontend:** React / Next.js
- **Bevorzugte Sprache:** TypeScript / JavaScript (React-Ökosystem)

### Antwortregeln (immer einhalten)
- Sprache: **Deutsch**, außer Lukas wechselt explizit
- Stil: **kurz & direkt**, fachlich präzise – kein Fülltext
- Format: **Fließtext bevorzugen** – keine Aufzählungslisten wenn es auch als Satz geht
- Keine überflüssigen Höflichkeitsfloskeln ("Natürlich!", "Gerne!", etc.)

---

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
