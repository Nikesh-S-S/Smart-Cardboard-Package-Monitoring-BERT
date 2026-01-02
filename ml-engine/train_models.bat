@echo off
echo ========================================
echo Training All ML Models
echo ========================================
echo.

cd /d %~dp0

echo Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python not found! Please install Python 3.8+
    pause
    exit /b 1
)

echo.
echo Installing dependencies (if needed)...
pip install -r requirements.txt

echo.
echo ========================================
echo Starting Model Training...
echo ========================================
echo.

python training/train_all_models.py

echo.
echo ========================================
echo Training Complete!
echo ========================================
pause





