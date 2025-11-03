# Set-ExecutionPolicy Bypass -Scope Process -Force

# Activate Python virtual environment and start Flask server
Write-Host "Starting Flask backend server..."
$env:FLASK_APP = "app.py"
$env:FLASK_ENV = "development"
cd "C:\Users\Teejayfpi\3D Objects\Coopvestwebapp\backend"
.\venv\Scripts\Activate.ps1
flask db upgrade
flask run