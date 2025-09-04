import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, FolderOpen, CheckSquare, Users, BarChart3, 
  Settings, Plus, Calendar, MessageSquare, FileText,
  ChevronRight, Star, Clock, TrendingUp
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  // Mock recent projects data
  const [recentProjects] = useState([
    {
      id: 1,
      title: 'E-commerce Platform',
      progress: 75,
      color: 'bg-blue-500'
    },
    {
      id: 2,
      title: 'Mobile App',
      progress: 45,
      color: 'bg-green-500'
    },
    {
      id: 3,
      title: 'Admin Dashboard',
      progress: 90,
      color: 'bg-purple-500'
    }
  ]);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, badge: null },
    { name: 'Projects', href: '/projects', icon: FolderOpen, badge: '12' },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare, badge: '45' },
    { name: 'Team', href: '/team', icon: Users, badge: '8' },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, badge: null },
    { name: 'Calendar', href: '/calendar', icon: Calendar, badge: null },
    { name: 'Messages', href: '/messages', icon: MessageSquare, badge: '3' },
    { name: 'Files', href: '/files', icon: FileText, badge: null },
  ];

  const adminNavigation = [
    { name: 'Admin Panel', href: '/admin', icon: Settings, badge: null },
    { name: 'User Management', href: '/admin/users', icon: Users, badge: null },
    { name: 'System Settings', href: '/admin/settings', icon: Settings, badge: null },
  ];

  const isActive = (href) => {
    if (href === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(href);
  };

  const handleNavigation = (href) => {
    navigate(href);
    if (isMobile) {
      onClose();
    }
  };

  return (
    <div className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } lg:translate-x-0 lg:static lg:inset-0`}>
      <div className="flex flex-col h-full bg-white border-r border-gray-200 w-64">
        {/* Logo and header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">TaskFlow</span>
          </div>
          
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:block p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* User info */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-primary-700">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {isAdmin ? 'Administrator' : 'Member'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="space-y-2">
            <button
              onClick={() => handleNavigation('/projects/new')}
              className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </button>
            <button
              onClick={() => handleNavigation('/tasks/new')}
              className="w-full flex items-center justify-center px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </button>
          </div>
        </div>

        {/* Main navigation */}
        <nav className="flex-1 px-6 py-4 space-y-1">
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Main Navigation
            </h3>
          </div>
          
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.href)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive(item.href)
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center">
                <item.icon className="w-5 h-5 mr-3" />
                {item.name}
              </div>
              {item.badge && (
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  isActive(item.href)
                    ? 'bg-primary-200 text-primary-800'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          {/* Admin navigation */}
          {isAdmin && (
            <>
              <div className="mb-4 mt-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Administration
                </h3>
              </div>
              
              {adminNavigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive(item.href)
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </button>
              ))}
            </>
          )}
        </nav>

        {/* Recent projects */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Recent Projects
            </h3>
          </div>
          
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleNavigation(`/projects/${project.id}`)}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {project.title}
                  </h4>
                  <span className="text-xs text-gray-500">
                    {project.progress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${project.color}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
          
          <button
            onClick={() => handleNavigation('/projects')}
            className="w-full mt-3 text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View all projects
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>TaskFlow v1.0</span>
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-yellow-500 fill-current" />
              <span>4.9</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
