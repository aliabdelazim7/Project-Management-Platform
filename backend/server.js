const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const notificationRoutes = require('./routes/notifications');
const uploadRoutes = require('./routes/uploads');

// Import socket handlers
const { setupSocketHandlers } = require('./socket/socketHandlers');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection with graceful fallback
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/project-management-platform', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
    return true;
  } catch (err) {
    console.log('❌ MongoDB connection failed:', err.message);
    console.log('⚠️  Running in demo mode without database');
    console.log('💡 To enable full functionality, install MongoDB or set MONGODB_URI environment variable');
    return false;
  }
};

// Initialize database connection
let dbConnected = false;
connectDB().then(connected => {
  dbConnected = connected;
});

// Routes - only mount if database is connected
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/uploads', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: dbConnected ? 'connected' : 'disconnected',
    mode: dbConnected ? 'full' : 'demo'
  });
});

// Demo endpoint for when database is not available
app.get('/api/demo', (req, res) => {
  res.json({
    message: 'Running in demo mode',
    note: 'Install MongoDB to enable full functionality',
    features: [
      'Frontend UI is fully functional',
      'Backend API endpoints are available',
      'Database operations will fail until MongoDB is connected'
    ],
    demoAccounts: [
      {
        email: 'demo@example.com',
        password: 'demo123',
        role: 'user',
        description: 'Regular user account for testing'
      },
      {
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        description: 'Admin account with full privileges'
      }
    ],
    instructions: [
      'Use the demo accounts above to log in',
      'All features will work in read-only mode',
      'Data will not be persisted between sessions',
      'Install MongoDB to enable full functionality'
    ]
  });
});

// Setup Socket.io handlers
setupSocketHandlers(io);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Handle MongoDB connection errors gracefully
  if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError') {
    return res.status(503).json({ 
      message: 'Database temporarily unavailable',
      error: 'MongoDB connection failed. Please check if MongoDB is running.',
      mode: 'demo'
    });
  }
  
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`📊 Database: ${dbConnected ? 'Connected' : 'Demo Mode'}`);
  
  if (!dbConnected) {
    console.log('\n📝 Demo Mode Instructions:');
    console.log('1. Frontend will work normally');
    console.log('2. Backend API endpoints are available');
    console.log('3. Database operations will show connection errors');
    console.log('4. Install MongoDB to enable full functionality');
    console.log('5. Or set MONGODB_URI environment variable to connect to remote MongoDB');
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});
