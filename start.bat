@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo  Finanzplaner - Dev-Umgebung wird gestartet
echo ============================================
echo  Backend (Kotlin/Spring Boot): http://localhost:8081
echo  Frontend (React/Vite):        http://localhost:5173
echo ============================================
echo.

REM --- Backend in eigenem Fenster starten ---
start "Finanzplaner Backend" cmd /k "cd /d "%~dp0backend" && gradlew bootRun"

REM --- Frontend in eigenem Fenster starten ---
start "Finanzplaner Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

REM --- Browser oeffnen, sobald Vite vermutlich bereit ist ---
start "" cmd /c "ping -n 7 127.0.0.1 >nul & start http://localhost:5173"

echo Zwei Fenster (Backend + Frontend) wurden geoeffnet.
echo Zum Beenden beide Fenster schliessen.
pause
