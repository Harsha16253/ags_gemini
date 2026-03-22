#!/bin/bash

# AI Grading System Backend - Startup Script
# This script sets up and runs the backend application

set -e

echo "=========================================="
echo "AI Grading System - Backend Startup"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Python version
echo "[1/6] Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 not found. Please install Python 3.8+${NC}"
    exit 1
fi

PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}')
echo -e "${GREEN}✓ Python ${PYTHON_VERSION} found${NC}"
echo ""

# Create virtual environment if it doesn't exist
echo "[2/6] Setting up virtual environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${GREEN}✓ Virtual environment created${NC}"
else
    echo -e "${GREEN}✓ Virtual environment already exists${NC}"
fi
echo ""

# Activate virtual environment
echo "[3/6] Activating virtual environment..."
source venv/bin/activate
echo -e "${GREEN}✓ Virtual environment activated${NC}"
echo ""

# Install dependencies
echo "[4/6] Installing Python dependencies..."
pip install -q -r requirements.txt
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Check Tesseract installation
echo "[5/6] Checking Tesseract OCR..."
if ! command -v tesseract &> /dev/null; then
    echo -e "${YELLOW}⚠ Tesseract OCR not found${NC}"
    echo "This is optional but recommended for image/PDF text extraction"
    echo ""
    echo "Install with:"
    echo "  Ubuntu/Debian: sudo apt-get install tesseract-ocr"
    echo "  macOS: brew install tesseract"
    echo "  Windows: https://github.com/UB-Mannheim/tesseract/wiki"
    echo ""
    read -p "Continue without Tesseract? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    TESS_VERSION=$(tesseract --version 2>&1 | head -n 1)
    echo -e "${GREEN}✓ Tesseract found: ${TESS_VERSION}${NC}"
fi
echo ""

# Verify .env file
echo "[6/6] Verifying configuration..."
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found!${NC}"
    echo ""
    echo "Create .env file with:"
    echo "  GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U"
    exit 1
fi

# Check if API key is set
if grep -q "GEMINI_API_KEY=" .env; then
    GEMINI_KEY=$(grep "GEMINI_API_KEY=" .env | cut -d'=' -f2)
    if [ -z "$GEMINI_KEY" ]; then
        echo -e "${RED}❌ GEMINI_API_KEY is empty in .env${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Gemini API key configured${NC}"
else
    echo -e "${RED}❌ GEMINI_API_KEY not found in .env${NC}"
    exit 1
fi

# Create necessary directories
mkdir -p exports
echo -e "${GREEN}✓ Export directory ready${NC}"
echo ""

# Display startup info
echo "=========================================="
echo -e "${GREEN}✓ Setup complete!${NC}"
echo "=========================================="
echo ""
echo "Starting AI Grading System Backend..."
echo "Server will run on: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo "=========================================="
echo ""

# Run the application
python3 main.py
