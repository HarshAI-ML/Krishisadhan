@echo off
echo Starting Krishisadhan Application...
echo.

REM Start Django Backend
echo [1/2] Starting Django Backend...
cd /d "C:\Users\laadr\Desktop\Kisosadhan\Krishisadhan\backend\server"
start "Django Server" cmd /k "venv\Scripts\activate && python manage.py runserver"

REM Wait a bit for Django to start
timeout /t 8 /nobreak > nul

REM Start React Frontend
echo [2/2] Starting React Frontend...
cd /d "C:\Users\laadr\Desktop\Kisosadhan\Krishisadhan\frontend"
start "React App" cmd /k "npm run dev"

echo.
echo =============================================
echo Servers are starting in separate windows:
echo.
echo Django Backend: http://localhost:8000
echo React Frontend: http://localhost:5173
echo.
echo Visit http://localhost:5173 to use the app!
echo =============================================
pause

