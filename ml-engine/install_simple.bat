@echo off
echo ========================================
echo Installing ML Dependencies (Simple)
echo ========================================
echo.

cd /d %~dp0

echo Checking Python version...
python --version
if errorlevel 1 (
    echo ERROR: Python not found!
    echo Please install Python 3.10 or 3.11 from python.org
    pause
    exit /b 1
)

echo.
echo Upgrading pip...
python -m pip install --upgrade pip
python -m pip install --upgrade setuptools wheel

echo.
echo Installing packages one by one...
echo.

echo [1/10] Installing numpy, pandas, scipy...
pip install numpy pandas scipy
if errorlevel 1 (
    echo WARNING: Some packages failed. Continuing...
)

echo.
echo [2/10] Installing scikit-learn...
pip install scikit-learn
if errorlevel 1 (
    echo WARNING: scikit-learn failed. You may need Visual C++ Build Tools.
)

echo.
echo [3/10] Installing xgboost...
pip install xgboost

echo.
echo [4/10] Installing flask, fastapi...
pip install flask flask-cors fastapi uvicorn

echo.
echo [5/10] Installing sentence-transformers...
pip install sentence-transformers transformers

echo.
echo [6/10] Installing matplotlib, seaborn...
pip install matplotlib seaborn plotly

echo.
echo [7/10] Installing utilities...
pip install joblib python-dateutil

echo.
echo [8/10] Installing statsmodels...
pip install statsmodels

echo.
echo [9/10] Installing scikit-plot...
pip install scikit-plot

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo If some packages failed, try:
echo 1. Install Python 3.11 (better compatibility)
echo 2. Install Visual C++ Build Tools
echo.
pause





