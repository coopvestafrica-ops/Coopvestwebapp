# Coopvest Web Application

Full-stack web version of the Coopvest application.

## Project Structure

- `frontend/` - Next.js TypeScript frontend application
- `backend/` - Python Flask backend API
- `database/` - Database configuration and migrations

## Setup Instructions

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

## Development

- Frontend runs on: http://localhost:3000
- Backend runs on: http://localhost:5000

## Features

- User Authentication
- Transaction Management
- Profile Management
- Savings Management
- Loan Applications