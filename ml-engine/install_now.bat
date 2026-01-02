@echo off
echo ========================================
echo Installing Essential ML Packages
echo ========================================
echo.

cd /d %~dp0

echo Upgrading pip...
python -m pip install --upgrade pip
python -m pip install --upgrade setuptools wheel

echo.
echo Installing core packages...
echo.

echo [1/8] Installing numpy...
python -m pip install numpy

echo [2/8] Installing pandas...
python -m pip install pandas

echo [3/8] Installing scipy...
python -m pip install scipy

echo [4/8] Installing scikit-learn...
python -m pip install scikit-learn

echo [5/8] Installing xgboost...
python -m pip install xgboost

echo [6/8] Installing flask and fastapi...
python -m pip install flask flask-cors fastapi uvicorn

echo [7/8] Installing sentence-transformers (BERT)...
python -m pip install sentence-transformers

echo [8/8] Installing other utilities...
python -m pip install joblib matplotlib seaborn statsmodels scikit-plot python-dateutil

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Now you can run:
echo   python training/train_all_models.py
echo.
pause





