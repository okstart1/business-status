# Dashboard Analytics Web App

A modern, full-stack dashboard analytics application built with React (Vite) frontend and FastAPI backend, featuring JWT authentication, PostgreSQL database, and interactive data visualizations.

## Features

- **Authentication**: Secure JWT-based login and registration
- **Dashboard**: Interactive dashboard with real-time metrics and charts
- **Analytics**: Advanced analytics page with multiple visualization types
- **User Management**: Complete user profile and settings management
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **API Documentation**: Auto-generated Swagger/OpenAPI docs
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Type Safety**: Full TypeScript support in frontend

## Project Structure

```
business-status/
├── frontend/              # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components (Dashboard, Analytics, etc.)
│   │   ├── context/      # React context providers (Auth, etc.)
│   │   ├── services/     # API service layer
│   │   ├── hooks/        # Custom React hooks
│   │   └── types/        # TypeScript type definitions
│   └── package.json
├── backend/              # FastAPI + Python backend
│   ├── app/
│   │   ├── models/      # SQLAlchemy database models
│   │   ├── routes/      # API route handlers
│   │   ├── schemas/     # Pydantic schemas
│   │   ├── services/    # Business logic services
│   │   └── utils/       # Utility functions (auth, security)
│   └── requirements.txt
├── docker-compose.yml    # PostgreSQL database setup
├── package.json         # Root package.json for convenience scripts
└── README.md           # This file
```

## Tech Stack

### Frontend
- **React 19** - UI library
- **Vite** - Fast build tool and dev server
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Recharts** - Data visualization library
- **Axios** - HTTP client

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **Pydantic** - Data validation
- **PostgreSQL** - Database
- **Alembic** - Database migrations
- **JWT** - Authentication tokens
- **Uvicorn** - ASGI server

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Docker and Docker Compose

### Installation & Setup

#### 1. Start Database

```bash
docker-compose up -d
```

This starts a PostgreSQL database on port 5433.

#### 2. Set Up Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database with sample data
python init_db.py --with-sample-data

# Start backend server
uvicorn app.main:app --reload --port 8000
```

#### 3. Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs (Swagger UI)
- **Alternative API Docs**: http://localhost:8000/redoc (ReDoc)

### Default Login Credentials

```
Email: admin@example.com
Password: admin123
```

## Development

### Running Everything at Once

From the root directory:

```bash
# Start database
docker-compose up -d

# Run both frontend and backend
npm run dev
```

### Available Scripts

#### Root Level (package.json)

- `npm run dev` - Start both frontend and backend concurrently
- `npm run frontend` - Start only frontend dev server
- `npm run backend` - Start only backend dev server
- `npm run build` - Build frontend for production

#### Frontend (frontend/)

- `npm run dev` - Start Vite development server (port 5173)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

#### Backend (backend/)

- `uvicorn app.main:app --reload --port 8000` - Start development server
- `python init_db.py` - Create database tables
- `python init_db.py --with-sample-data` - Create tables and add sample data
- `alembic upgrade head` - Run database migrations
- `alembic revision --autogenerate -m "message"` - Create new migration

### Project Features in Detail

#### Backend API Endpoints

**Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh` - Refresh access token

**Metrics**
- `GET /api/metrics` - List all metrics (with pagination)
- `POST /api/metrics` - Create new metric
- `GET /api/metrics/summary` - Get aggregated metrics
- `GET /api/metrics/trends` - Get time-series trend data
- `GET /api/metrics/{id}` - Get specific metric
- `PUT /api/metrics/{id}` - Update metric
- `DELETE /api/metrics/{id}` - Delete metric

**Dashboard**
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/config` - Get user's dashboard config
- `PUT /api/dashboard/config` - Update dashboard configuration

**Users**
- `GET /api/users` - List all users (admin only)
- `GET /api/users/{id}` - Get specific user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

#### Frontend Pages

- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user registration
- **Dashboard** (`/`) - Main dashboard with metrics and charts
- **Analytics** (`/analytics`) - Advanced analytics and data visualization
- **Users** (`/users`) - User management (admin)
- **Settings** (`/settings`) - User profile and preferences

#### Database Models

**Users**
- ID (UUID)
- Email (unique)
- Username (unique)
- Hashed Password
- Active status
- Created/Updated timestamps

**Metrics**
- ID (UUID)
- Metric Name
- Metric Value (numeric)
- Metric Type (gauge/counter)
- Metadata (JSON)
- Timestamp
- User ID (foreign key)

**Dashboard Configs**
- ID (UUID)
- User ID (foreign key)
- Name
- Description
- Configuration (JSON)
- Is Default flag
- Created/Updated timestamps

## Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# Database
DATABASE_URL=postgresql+asyncpg://dashboard_user:dashboard_password@localhost:5433/dashboard_analytics

# Security
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
CORS_ORIGINS=["http://localhost:5173"]
```

### Frontend Environment Variables

Create a `.env` file in the `frontend/` directory (optional):

```bash
VITE_API_URL=http://localhost:8000
```

## Sample Data

The database initialization script creates:
- 1 admin user (admin@example.com / admin123)
- 35 sample metrics (7 days of data for 5 different metrics)
- 1 default dashboard configuration

Metrics include:
- Revenue (monthly)
- Active Users (daily)
- Conversion Rate (percentage)
- Page Views (counter)
- Response Time (milliseconds)

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps

# View PostgreSQL logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Backend Issues

```bash
# Check backend logs
# The uvicorn server will show errors in the terminal

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Reset database
docker-compose down -v
docker-compose up -d
python init_db.py --with-sample-data

# 8000 is ocuppied
lsof -ti:8000 | xargs kill -9
```

### Frontend Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## Production Deployment

### Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start with production server (gunicorn)
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend

```bash
# Build for production
npm run build

# The dist/ folder can be served with any static file server
# Example with nginx, apache, or serve
npx serve -s dist
```

## Architecture & Design

This project follows modern best practices:

- **Separation of Concerns**: Clear separation between frontend and backend
- **Type Safety**: TypeScript in frontend, Pydantic in backend
- **API-First Design**: RESTful API with OpenAPI documentation
- **Async/Await**: Fully async backend for better performance
- **Security**: JWT authentication, password hashing, CORS protection
- **Scalability**: Modular architecture, easy to extend
- **Developer Experience**: Hot reload, auto-generated docs, type hints

## Documentation

- **API Documentation**: Visit http://localhost:8000/docs when backend is running
- **Architecture Details**: See `ARCHITECTURE.md`
- **Design Specifications**: See `DESIGN_SPECIFICATION.md`
- **Component Specs**: See `COMPONENT_SPECIFICATIONS.md`

## Contributing

1. Create a feature branch
2. Make your changes
3. Add tests if applicable
4. Submit a pull request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

For issues or questions:
- Check the API documentation at http://localhost:8000/docs
- Review the error logs in the terminal
- Check the browser console for frontend errors

## Roadmap

Future enhancements:
- [ ] Real-time updates with WebSockets
- [ ] Advanced data filtering and search
- [ ] Export data to CSV/Excel
- [ ] Email notifications
- [ ] Role-based access control (RBAC)
- [ ] Multi-tenant support
- [ ] Custom dashboard layouts
- [ ] Mobile app with React Native
- [ ] Integration with third-party APIs
- [ ] Advanced analytics and ML insights
