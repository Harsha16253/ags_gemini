@echo off
REM AI Grading System Backend - Windows Startup Script

echo.
echo ==========================================
echo AI Grading System - Backend Startup
echo ==========================================
echo.

REM Check Python version
echo [1/6] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Please install Python 3.8 or higher
    echo Download from: https://www.python.org/downloads/
    exit /b 1
)

for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
echo OK - Python %PYTHON_VERSION% found
echo.

REM Create virtual environment if it doesn't exist
echo [2/6] Setting up virtual environment...
if not exist "venv" (
    python -m venv venv
    echo OK - Virtual environment created
) else (
    echo OK - Virtual environment already exists
)
echo.

REM Activate virtual environment
echo [3/6] Activating virtual environment...
call venv\Scripts\activate.bat
echo OK - Virtual environment activated
echo.

REM Install dependencies
echo [4/6] Installing Python dependencies...
pip install -q -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    exit /b 1
)
echo OK - Dependencies installed
echo.

REM Check Tesseract installation
echo [5/6] Checking Tesseract OCR...
tesseract --version >nul 2>&1
if errorlevel 1 (
    echo WARNING: Tesseract OCR not found
    echo This is optional but recommended for image/PDF text extraction
    echo.
    echo Install Tesseract from: https://github.com/UB-Mannheim/tesseract/wiki
    echo.
    set /p choice="Continue without Tesseract? (Y/N): "
    if /i not "%choice%"=="Y" (
        exit /b 1
    )
) else (
    echo OK - Tesseract found
)
echo.

REM Verify .env file
echo [6/6] Verifying configuration...
if not exist ".env" (
    echo ERROR: .env file not found!
    echo.
    echo Create .env file with:
    echo   GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
    exit /b 1
)

findstr /r "GEMINI_API_KEY=" .env >nul 2>&1
if errorlevel 1 (
    echo ERROR: GEMINI_API_KEY not found in .env
    exit /b 1
)
echo OK - Gemini API key configured
echo.

REM Create necessary directories
if not exist "exports" mkdir exports
echo OK - Export directory ready
echo.

REM Display startup info
echo ==========================================
echo OK - Setup complete!
echo ==========================================
echo.
echo Starting AI Grading System Backend...
echo Server will run on: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo ==========================================
echo.

REM Run the application
python main.py
