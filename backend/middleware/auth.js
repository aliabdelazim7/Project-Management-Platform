const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

// Demo user data for when database is not connected
const DEMO_USERS = [
  {
    _id: 'demo-user-1',
    name: 'Demo User',
    email: 'demo@example.com',
    role: 'user',
    isActive: true,
    avatar: null,
    lastLogin: new Date(),
    toPublicJSON: function() {
      return {
        _id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        avatar: this.avatar,
        lastLogin: this.lastLogin,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }
  },
  {
    _id: 'demo-admin-1',
    name: 'Demo Admin',
    email: 'admin@example.com',
    role: 'admin',
    isActive: true,
    avatar: null,
    lastLogin: new Date(),
    toPublicJSON: function() {
      return {
        _id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        avatar: this.avatar,
        lastLogin: this.lastLogin,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }
  }
];

// Middleware to authenticate JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demo-secret-key');
    
    // Check if database is connected
    const isDatabaseConnected = () => {
      return mongoose.connection.readyState === 1;
    };

    if (!isDatabaseConnected()) {
      // Demo mode - check demo users
      const demoUser = DEMO_USERS.find(user => user._id === decoded.userId);
      if (demoUser) {
        req.user = demoUser;
        return next();
      }
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Production mode - check database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'User account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Authentication error' });
  }
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Middleware to check if user owns the resource or is admin
const requireOwnershipOrAdmin = (resourceOwnerId) => {
  return (req, res, next) => {
    if (req.user.role === 'admin') {
      return next();
    }
    
    if (req.user._id.toString() === resourceOwnerId.toString()) {
      return next();
    }
    
    res.status(403).json({ message: 'Access denied' });
  };
};

// Middleware to check if user is project member
const requireProjectMembership = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const Project = require('../models/Project');
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (!project.isMember(req.user._id)) {
      return res.status(403).json({ message: 'Project access denied' });
    }
    
    req.project = project;
    next();
  } catch (error) {
    console.error('Project membership check error:', error);
    res.status(500).json({ message: 'Error checking project access' });
  }
};

// Middleware to check if user can edit project (owner or admin role)
const requireProjectEditAccess = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const Project = require('../models/Project');
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (!project.hasRole(req.user._id, 'admin') && project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Project edit access denied' });
    }
    
    req.project = project;
    next();
  } catch (error) {
    console.error('Project edit access check error:', error);
    res.status(500).json({ message: 'Error checking project edit access' });
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireOwnershipOrAdmin,
  requireProjectMembership,
  requireProjectEditAccess
};
