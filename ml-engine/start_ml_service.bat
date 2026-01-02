@echo off
echo ========================================
echo Starting ML Engine Service
echo ========================================
echo.
echo ML Service will run on: http://localhost:5001
echo.
echo Keep this window open!
echo Press Ctrl+C to stop
echo.
echo ========================================
echo.

cd /d %~dp0
python src/api/ml_service.py

pause




python --version
if errorlevel 1 (
    echo ERROR: Python not found! Please install Python 3.8+
    pause
    exit /b 1
)

echo.
echo Starting ML API Service on port 5001...
echo Press Ctrl+C to stop
echo.

python src/api/ml_service.py

pause

