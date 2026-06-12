@echo off
setlocal
cd /d "%~dp0"
set "PORT=8080"

REM --- Pruefen ob der Port schon belegt ist (sonst oeffnet sich eine fremde App) ---
netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  echo.
  echo [!] Port %PORT% ist bereits belegt - dort laeuft schon etwas anderes.
  echo     Schliesse die andere Anwendung oder aendere PORT oben in dieser Datei.
  echo.
  pause
  exit /b 1
)

echo Starte Finanzplaner unter http://localhost:%PORT%/index.html

REM --- Browser verzoegert oeffnen, damit der Server bereits laeuft ---
start "" cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:%PORT%/index.html"

REM --- Server im Vordergrund: Fenster schliessen beendet den Server ---
python -m http.server %PORT% 2>nul || python3 -m http.server %PORT% 2>nul || npx serve -p %PORT%
pause
