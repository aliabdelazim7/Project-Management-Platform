import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, isAuthenticated, accessToken } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Create socket connection
    const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      auth: {
        token: accessToken
      },
      transports: ['websocket', 'polling']
    });

    // Connection events
    newSocket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
      toast.error('Connection error. Trying to reconnect...');
    });

    // Task events
    newSocket.on('task_updated', (data) => {
      console.log('Task updated:', data);
      toast.success(`Task "${data.task.title}" has been updated`);
    });

    newSocket.on('task_assigned', (data) => {
      console.log('Task assigned:', data);
      if (data.assigneeId === user?.id) {
        toast.success(`You have been assigned to "${data.task.title}"`);
      } else {
        toast.success(`Task "${data.task.title}" assigned to ${data.assigneeName}`);
      }
    });

    newSocket.on('task_created', (data) => {
      console.log('Task created:', data);
      toast.success(`New task "${data.task.title}" created in ${data.projectTitle}`);
    });

    newSocket.on('task_deleted', (data) => {
      console.log('Task deleted:', data);
      toast.success(`Task "${data.taskTitle}" has been deleted`);
    });

    // Project events
    newSocket.on('project_updated', (data) => {
      console.log('Project updated:', data);
      toast.success(`Project "${data.project.title}" has been updated`);
    });

    newSocket.on('project_created', (data) => {
      console.log('Project created:', data);
      toast.success(`New project "${data.project.title}" created`);
    });

    newSocket.on('project_deleted', (data) => {
      console.log('Project deleted:', data);
      toast.success(`Project "${data.projectTitle}" has been deleted`);
    });

    // Comment events
    newSocket.on('comment_added', (data) => {
      console.log('Comment added:', data);
      toast.success(`New comment on task "${data.taskTitle}"`);
    });

    // Notification events
    newSocket.on('notification', (data) => {
      console.log('New notification:', data);
      toast.success(data.message, {
        duration: 5000,
        icon: '🔔'
      });
    });

    // User status events
    newSocket.on('user_online', (data) => {
      console.log('User online:', data);
      toast.success(`${data.userName} is now online`);
    });

    newSocket.on('user_offline', (data) => {
      console.log('User offline:', data);
      toast.success(`${data.userName} is now offline`);
    });

    // Join user's personal room
    if (user?.id) {
      newSocket.emit('join_user_room', { userId: user.id });
    }

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [isAuthenticated, accessToken, user?.id]);

  // Join project room
  const joinProjectRoom = (projectId) => {
    if (socket && isConnected) {
      socket.emit('join_project_room', { projectId });
    }
  };

  // Leave project room
  const leaveProjectRoom = (projectId) => {
    if (socket && isConnected) {
      socket.emit('leave_project_room', { projectId });
    }
  };

  // Emit typing indicator
  const emitTyping = (projectId, taskId, isTyping) => {
    if (socket && isConnected) {
      socket.emit('typing', { projectId, taskId, isTyping });
    }
  };

  // Listen to typing events
  const onTyping = (callback) => {
    if (socket) {
      socket.on('typing', callback);
      return () => socket.off('typing', callback);
    }
  };

  const value = {
    socket,
    isConnected,
    joinProjectRoom,
    leaveProjectRoom,
    emitTyping,
    onTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
