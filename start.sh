#!/bin/bash

echo "🚀 Starting Project Management Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running (optional check)
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB not found. Make sure MongoDB is running or use MongoDB Atlas."
fi

echo "📦 Installing dependencies..."

# Install root dependencies
npm install

# Install backend dependencies
echo "🔧 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "🎨 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "✅ Dependencies installed successfully!"

echo ""
echo "🔧 Next steps:"
echo "1. Copy backend/env.example to backend/.env"
echo "2. Configure your environment variables in backend/.env"
echo "3. Start MongoDB (if using local instance)"
echo "4. Run 'npm run dev' to start both backend and frontend"
echo ""
echo "🌐 The application will be available at:"
echo "   - Backend API: http://localhost:5000"
echo "   - Frontend: http://localhost:3000"
echo ""
echo "🎯 Demo credentials:"
echo "   - Email: demo@example.com"
echo "   - Password: demo123"
echo ""
echo "Happy coding! 🎉"
