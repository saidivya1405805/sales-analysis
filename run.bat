@echo off
echo --- SQL Data Analysis System ---
echo Checking for Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in your PATH.
    echo Please install Python from https://www.python.org/ and check "Add Python to PATH".
    pause
    exit /b
)

echo Installing dependencies from requirements.txt...
pip install -r requirements.txt

echo Running the analysis...
python main.py

echo.
echo Done! Check for 'sales_by_category.png' in this folder.
pause
