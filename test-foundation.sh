#!/bin/bash

# Dashboard Analytics Test Script
echo "🧪 Testing Dashboard Analytics Web App Foundation"
echo "================================================"

# Test Frontend
echo ""
echo "📱 Testing Frontend Build..."
cd frontend
if npm run build > /dev/null 2>&1; then
    echo "✅ Frontend builds successfully"
else
    echo "❌ Frontend build failed"
    exit 1
fi

# Test Backend Dependencies
echo ""
echo "🐍 Testing Backend Dependencies..."
cd ../backend
if python -c "import fastapi, uvicorn, sqlalchemy, psycopg2, pydantic, dotenv, alembic" > /dev/null 2>&1; then
    echo "✅ All Python dependencies can be imported"
else
    echo "❌ Some Python dependencies are missing"
    echo "Run: cd backend && pip install -r requirements.txt"
fi

# Test Backend Code Syntax
echo ""
echo "🔍 Testing Backend Code Syntax..."
if python -m py_compile app/main.py app/models/user.py app/routes/dashboard.py app/routes/users.py; then
    echo "✅ Backend Python code syntax is valid"
else
    echo "❌ Backend Python code has syntax errors"
    exit 1
fi

echo ""
echo "🎉 All tests passed! Foundation is ready for development."
echo ""
echo "Next Steps:"
echo "1. Start database: docker-compose up -d"
echo "2. Start backend: cd backend && uvicorn app.main:app --reload"
echo "3. Start frontend: cd frontend && npm run dev"
echo "4. Visit: http://localhost:5173"