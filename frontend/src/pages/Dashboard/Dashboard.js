import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, Area, AreaChart
} from 'recharts';
import { 
  Clock, Users, CheckCircle, AlertCircle, TrendingUp, 
  FileText, FolderOpen, Target, Zap, Plus
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Dashboard = () => {
  const { user } = useSelector(state => state.auth);
  const { user: authUser, isAuthenticated, loading } = useAuth();
  const [recentActivity, setRecentActivity] = useState([]);
  const [quickStats, setQuickStats] = useState({});

  // Debug information
  console.log('Dashboard Debug Info:', {
    reduxUser: user,
    authUser: authUser,
    isAuthenticated,
    loading,
    accessToken: localStorage.getItem('accessToken')
  });

  // Mock data for demonstration
  useEffect(() => {
    setRecentActivity([
      { id: 1, type: 'task_completed', message: 'Task "Design homepage" marked as completed', time: '2 hours ago', user: 'John Doe' },
      { id: 2, type: 'project_created', message: 'New project "E-commerce Platform" created', time: '4 hours ago', user: 'Jane Smith' },
      { id: 3, type: 'comment_added', message: 'Comment added to "API Integration" task', time: '6 hours ago', user: 'Mike Johnson' },
      { id: 4, type: 'deadline_approaching', message: 'Deadline approaching for "User Testing" task', time: '1 day ago', user: 'System' },
      { id: 5, type: 'member_joined', message: 'Sarah Wilson joined "Mobile App" project', time: '2 days ago', user: 'System' }
    ]);

    setQuickStats({
      totalProjects: 12,
      activeTasks: 45,
      completedThisWeek: 23,
      overdueTasks: 3,
      teamMembers: 8,
      productivity: 87
    });
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Show authentication debug info
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-4">
            <h2 className="text-lg font-semibold text-yellow-800 mb-2">Authentication Debug</h2>
            <div className="text-sm text-yellow-700 space-y-1">
              <p>Redux User: {user ? 'Present' : 'Missing'}</p>
              <p>Auth User: {authUser ? 'Present' : 'Missing'}</p>
              <p>Is Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
              <p>Loading: {loading ? 'Yes' : 'No'}</p>
              <p>Access Token: {localStorage.getItem('accessToken') ? 'Present' : 'Missing'}</p>
            </div>
          </div>
          <p className="text-gray-600">Please log in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const projectProgressData = [
    { name: 'E-commerce Platform', completed: 75, total: 100, color: '#10B981' },
    { name: 'Mobile App', completed: 45, total: 80, color: '#3B82F6' },
    { name: 'Admin Dashboard', completed: 90, total: 100, color: '#8B5CF6' },
    { name: 'API Integration', completed: 30, total: 60, color: '#F59E0B' },
    { name: 'User Testing', completed: 15, total: 40, color: '#EF4444' }
  ];

  const weeklyProgressData = [
    { day: 'Mon', completed: 12, planned: 15 },
    { day: 'Tue', completed: 18, planned: 20 },
    { day: 'Wed', completed: 15, planned: 18 },
    { day: 'Thu', completed: 22, planned: 25 },
    { day: 'Fri', completed: 20, planned: 22 },
    { day: 'Sat', completed: 8, planned: 10 },
    { day: 'Sun', completed: 5, planned: 8 }
  ];

  const taskStatusData = [
    { name: 'Completed', value: 45, color: '#10B981' },
    { name: 'In Progress', value: 28, color: '#3B82F6' },
    { name: 'To Do', value: 32, color: '#6B7280' },
    { name: 'Blocked', value: 5, color: '#EF4444' }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'task_completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'project_created': return <FolderOpen className="w-4 h-4 text-blue-500" />;
      case 'comment_added': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'deadline_approaching': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'member_joined': return <Users className="w-4 h-4 text-indigo-500" />;
      default: return <Zap className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'task_completed': return 'bg-green-50 border-green-200';
      case 'project_created': return 'bg-blue-50 border-blue-200';
      case 'comment_added': return 'bg-purple-50 border-purple-200';
      case 'deadline_approaching': return 'bg-yellow-50 border-yellow-200';
      case 'member_joined': return 'bg-indigo-50 border-indigo-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your projects today
          </p>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-2xl font-bold text-gray-900">{quickStats.totalProjects}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FolderOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                +12% from last month
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{quickStats.activeTasks}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-blue-600">
                <Clock className="w-4 h-4 mr-1" />
                {quickStats.completedThisWeek} completed this week
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Team Members</p>
                <p className="text-2xl font-bold text-gray-900">{quickStats.teamMembers}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-purple-600">
                <Target className="w-4 h-4 mr-1" />
                All active and engaged
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Productivity</p>
                <p className="text-2xl font-bold text-gray-900">{quickStats.productivity}%</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-orange-600">
                <Zap className="w-4 h-4 mr-1" />
                +5% from last week
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Progress Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={weeklyProgressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="planned" 
                  stackId="1" 
                  stroke="#6B7280" 
                  fill="#6B7280" 
                  fillOpacity={0.3}
                  name="Planned"
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stackId="1" 
                  stroke="#10B981" 
                  fill="#10B981" 
                  fillOpacity={0.8}
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Task Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Progress */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Progress Overview</h3>
          <div className="space-y-4">
            {projectProgressData.map((project, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{project.name}</span>
                    <span className="text-sm text-gray-600">
                      {project.completed}/{project.total} tasks
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${(project.completed / project.total) * 100}%`,
                        backgroundColor: project.color
                      }}
                    />
                  </div>
                </div>
                <div className="ml-4">
                  <span className="text-sm font-medium text-gray-900">
                    {Math.round((project.completed / project.total) * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div 
                  key={activity.id} 
                  className={`flex items-start space-x-3 p-3 rounded-lg border ${getActivityColor(activity.type)}`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <div className="flex items-center mt-1 text-xs text-gray-500">
                      <span>{activity.user}</span>
                      <span className="mx-2">•</span>
                      <span>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-center px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <Plus className="w-4 h-4 mr-2" />
                Create New Project
              </button>
              <button className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <CheckCircle className="w-4 h-4 mr-2" />
                Add New Task
              </button>
              <button className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Users className="w-4 h-4 mr-2" />
                Invite Team Member
              </button>
              <button className="w-full flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <FileText className="w-4 h-4 mr-2" />
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
