import React, { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  getCurrentUser, 
  logout, 
  selectAuth, 
  selectIsAuthenticated,
  selectUser,
  selectAccessToken
} from '../store/slices/authSlice';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error } = useSelector(selectAuth);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const accessToken = useSelector(selectAccessToken);
  
  const [initialized, setInitialized] = useState(false);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token) {
          await dispatch(getCurrentUser()).unwrap();
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        // Clear invalid tokens
        authService.clearTokens();
      } finally {
        setInitialized(true);
      }
    };

    initializeAuth();
  }, [dispatch]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      authService.clearTokens();
      navigate('/login');
    }
  };

  // Check if user has specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Check if user is admin
  const isAdmin = () => {
    return hasRole('admin');
  };

  // Check if user can edit project
  const canEditProject = (project) => {
    if (!project || !user) return false;
    
    if (isAdmin()) return true;
    if (project.owner === user._id) return true;
    
    const member = project.members?.find(m => m.user === user._id);
    return member?.role === 'admin';
  };

  // Check if user can delete project
  const canDeleteProject = (project) => {
    if (!project || !user) return false;
    
    if (isAdmin()) return true;
    return project.owner === user._id;
  };

  // Check if user can assign tasks
  const canAssignTasks = (project) => {
    if (!project || !user) return false;
    
    if (isAdmin()) return true;
    if (project.owner === user._id) return true;
    
    const member = project.members?.find(m => m.user === user._id);
    return member?.role === 'admin' || member?.role === 'member';
  };

  const value = {
    user,
    isAuthenticated,
    accessToken,
    loading: loading || !initialized,
    error,
    logout: handleLogout,
    hasRole,
    isAdmin,
    canEditProject,
    canDeleteProject,
    canAssignTasks,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
