# Deploy auf Koyeb (kostenlos)

Ein Container: Spring Boot liefert das Vite-Frontend mit aus. Eine URL, kein CORS.

## Einmalig

1. Repo zu GitHub pushen (falls noch nicht):
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/<dein-user>/finanzplaner.git
   git push -u origin main
   ```
2. Auf [koyeb.com](https://www.koyeb.com) mit GitHub anmelden (keine Kreditkarte nötig).
3. **Create Web Service** → GitHub → Repo `finanzplaner` wählen.
4. Builder: **Dockerfile** (Root, wird automatisch erkannt).
5. Instance: **Free** (0.1 vCPU / 512 MB).
6. Deploy klicken. Erster Build dauert ~5–10 Min (Gradle lädt alles).

Danach: URL wie `https://finanzplaner-<user>.koyeb.app` – die schickst du deinen Freunden.

## Updates

Einfach `git push` – Koyeb baut und deployt automatisch neu.

## Hinweise

- Free-Instanz schläft nach Inaktivität ein → erster Aufruf danach dauert ~30–60 s.
- DB ist in-memory (nur Stammdaten), Nutzerdaten liegen im Browser → nichts geht verloren.
- Lokal ändert sich nichts, `start.bat` funktioniert wie bisher.
