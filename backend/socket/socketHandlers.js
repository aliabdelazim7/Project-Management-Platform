const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Store connected users
const connectedUsers = new Map();

// Authenticate socket connection
const authenticateSocket = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return null;
    }
    
    return user;
  } catch (error) {
    return null;
  }
};

// Setup socket handlers
const setupSocketHandlers = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error'));
      }
      
      const user = await authenticateSocket(token);
      if (!user) {
        return next(new Error('Authentication error'));
      }
      
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user._id})`);
    
    // Store connected user
    connectedUsers.set(socket.user._id.toString(), {
      socketId: socket.id,
      user: socket.user
    });
    
    // Join user to their personal room
    socket.join(`user_${socket.user._id}`);
    
    // Join user to their project rooms
    socket.emit('connected', {
      message: 'Connected to real-time updates',
      user: socket.user
    });

    // Handle joining project room
    socket.on('join_project', (projectId) => {
      socket.join(`project_${projectId}`);
      console.log(`User ${socket.user.name} joined project ${projectId}`);
    });

    // Handle leaving project room
    socket.on('leave_project', (projectId) => {
      socket.leave(`project_${projectId}`);
      console.log(`User ${socket.user.name} left project ${projectId}`);
    });

    // Handle task updates
    socket.on('task_updated', (data) => {
      const { projectId, task, action, updatedBy } = data;
      
      // Emit to all users in the project room
      socket.to(`project_${projectId}`).emit('task_updated', {
        task,
        action,
        updatedBy: {
          id: socket.user._id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
      
      console.log(`Task ${action} by ${socket.user.name} in project ${projectId}`);
    });

    // Handle task assignment
    socket.on('task_assigned', (data) => {
      const { projectId, task, assigneeId, assignedBy } = data;
      
      // Emit to the assignee
      socket.to(`user_${assigneeId}`).emit('task_assigned', {
        task,
        assignedBy: {
          id: socket.user._id,
          name: socket.user.name
        },
        projectId,
        timestamp: new Date()
      });
      
      // Emit to project room
      socket.to(`project_${projectId}`).emit('task_assigned', {
        task,
        assigneeId,
        assignedBy: {
          id: socket.user._id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
      
      console.log(`Task assigned by ${socket.user.name} to user ${assigneeId}`);
    });

    // Handle project updates
    socket.on('project_updated', (data) => {
      const { projectId, project, action, updatedBy } = data;
      
      // Emit to all users in the project room
      socket.to(`project_${projectId}`).emit('project_updated', {
        project,
        action,
        updatedBy: {
          id: socket.user._id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
      
      console.log(`Project ${action} by ${socket.user.name} in project ${projectId}`);
    });

    // Handle new comments
    socket.on('comment_added', (data) => {
      const { projectId, taskId, comment, addedBy } = data;
      
      // Emit to all users in the project room
      socket.to(`project_${projectId}`).emit('comment_added', {
        taskId,
        comment,
        addedBy: {
          id: socket.user._id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
      
      console.log(`Comment added by ${socket.user.name} on task ${taskId}`);
    });

    // Handle user typing
    socket.on('typing_start', (data) => {
      const { projectId, taskId } = data;
      
      socket.to(`project_${projectId}`).emit('user_typing', {
        userId: socket.user._id,
        userName: socket.user.name,
        taskId,
        isTyping: true
      });
    });

    socket.on('typing_stop', (data) => {
      const { projectId, taskId } = data;
      
      socket.to(`project_${projectId}`).emit('user_typing', {
        userId: socket.user._id,
        userName: socket.user.name,
        taskId,
        isTyping: false
      });
    });

    // Handle user status
    socket.on('user_status', (status) => {
      // Update user status in connected users map
      if (connectedUsers.has(socket.user._id.toString())) {
        connectedUsers.get(socket.user._id.toString()).status = status;
      }
      
      // Emit to all connected users
      socket.broadcast.emit('user_status_changed', {
        userId: socket.user._id,
        userName: socket.user.name,
        status,
        timestamp: new Date()
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.user._id})`);
      
      // Remove from connected users
      connectedUsers.delete(socket.user._id.toString());
      
      // Emit user offline status
      socket.broadcast.emit('user_offline', {
        userId: socket.user._id,
        userName: socket.user.name,
        timestamp: new Date()
      });
    });
  });
};

// Utility functions for emitting events from other parts of the application
const emitTaskUpdate = (io, projectId, task, action, updatedBy) => {
  io.to(`project_${projectId}`).emit('task_updated', {
    task,
    action,
    updatedBy,
    timestamp: new Date()
  });
};

const emitTaskAssignment = (io, projectId, task, assigneeId, assignedBy) => {
  io.to(`user_${assigneeId}`).emit('task_assigned', {
    task,
    assignedBy,
    projectId,
    timestamp: new Date()
  });
  
  io.to(`project_${projectId}`).emit('task_assigned', {
    task,
    assigneeId,
    assignedBy,
    timestamp: new Date()
  });
};

const emitProjectUpdate = (io, projectId, project, action, updatedBy) => {
  io.to(`project_${projectId}`).emit('project_updated', {
    project,
    action,
    updatedBy,
    timestamp: new Date()
  });
};

const emitCommentAdded = (io, projectId, taskId, comment, addedBy) => {
  io.to(`project_${projectId}`).emit('comment_added', {
    taskId,
    comment,
    addedBy,
    timestamp: new Date()
  });
};

const emitNotification = (io, userId, notification) => {
  io.to(`user_${userId}`).emit('new_notification', {
    notification,
    timestamp: new Date()
  });
};

// Get connected users
const getConnectedUsers = () => {
  return Array.from(connectedUsers.values());
};

// Check if user is online
const isUserOnline = (userId) => {
  return connectedUsers.has(userId.toString());
};

module.exports = {
  setupSocketHandlers,
  emitTaskUpdate,
  emitTaskAssignment,
  emitProjectUpdate,
  emitCommentAdded,
  emitNotification,
  getConnectedUsers,
  isUserOnline
};
