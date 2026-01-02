@echo off
echo ========================================
echo Leann Cartons - ML Project Startup
echo ========================================
echo.

echo This will start:
echo 1. ML Service (Python) on port 5001
echo 2. Spring Boot (Java) on port 8081
echo.
echo Make sure you have:
echo - Python 3.8+ installed
echo - Java 21 installed
echo - MySQL running
echo.
pause

echo.
echo ========================================
echo Step 1: Training ML Models (if needed)
echo ========================================
echo.
set /p train="Have you trained the models? (y/n): "
if /i "%train%"=="n" (
    echo Training models...
    cd ml-engine
    call train_models.bat
    cd ..
)

echo.
echo ========================================
echo Step 2: Starting ML Service
echo ========================================
echo.
start "ML Service" cmd /k "cd ml-engine && python src/api/ml_service.py"

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo Step 3: Starting Spring Boot
echo ========================================
echo.
start "Spring Boot" cmd /k "mvn spring-boot:run"

echo.
echo ========================================
echo Services Starting...
echo ========================================
echo.
echo ML Service: http://localhost:5001
echo Spring Boot: http://localhost:8081
echo.
echo Two new windows opened:
echo - ML Service window (keep open)
echo - Spring Boot window (keep open)
echo.
echo Press any key to exit this window...
pause >nul





