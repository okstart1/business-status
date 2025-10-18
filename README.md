# Dashboard Analytics Web App

A modern dashboard analytics application built with React (Vite) frontend and FastAPI backend.

## Project Structure

```
business-status/
├── frontend/          # React + Vite frontend
├── backend/           # FastAPI backend
├── docker-compose.yml # PostgreSQL database setup
└── README.md         # This file
```

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- Docker and Docker Compose

### 1. Start Database

```bash
docker-compose up -d
```

### 2. Start Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Login: Use admin@example.com / admin123

## Development

### Backend API

The FastAPI backend provides:
- RESTful API endpoints
- Database integration with SQLAlchemy
- Data validation with Pydantic
- Auto-generated API documentation

### Frontend

The React frontend includes:
- TypeScript for type safety
- Tailwind CSS for styling
- React Router for navigation
- Recharts for data visualization
- Axios for API communication

### Database

PostgreSQL database with:
- Docker setup for easy development
- SQLAlchemy ORM
- Alembic for migrations

## Configuration

Copy `.env.example` to `.env` in the backend directory and update the database connection string:

```bash
cd backend
cp .env.example .env
```

## Scripts

### Root level scripts (package.json)

- `npm run dev` - Start both frontend and backend in development mode
- `npm run frontend` - Start only frontend
- `npm run backend` - Start only backend
- `npm run build` - Build frontend for production

### Frontend scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Backend

- `uvicorn app.main:app --reload` - Start development server
- `alembic upgrade head` - Run database migrations

## Next Steps

1. Define your data models in `backend/app/models/`
2. Create API endpoints in `backend/app/routes/`
3. Build dashboard components in `frontend/src/components/`
4. Add charts and visualizations using Recharts
5. Implement authentication and user management
6. Add real-time data updates with WebSockets