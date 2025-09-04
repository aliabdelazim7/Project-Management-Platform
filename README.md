# Project Management & Collaboration Platform

A full-stack project management and collaboration platform built with Node.js, Express, MongoDB, React, and Tailwind CSS. This platform provides features similar to Trello and Notion, with real-time collaboration capabilities.

## 🚀 Features

### Authentication & Authorization

- User registration and login with JWT
- Role-based access control (Admin, Member)
- Secure password hashing with bcrypt
- Access and refresh token system

### Project Management

- Create, read, update, and delete projects
- Invite team members by email
- Role-based project permissions
- Project status tracking

### Task Management

- Full CRUD operations for tasks
- Task assignment and status tracking
- Priority levels and deadlines
- File attachments support
- Comments and collaboration

### Real-time Collaboration

- Socket.io integration for live updates
- Real-time task status changes
- Live notifications
- User presence indicators

### File Management

- Secure file uploads with Cloudinary
- Support for multiple file types
- File size and type validation
- Organized file storage

### Notifications

- In-app notifications
- Email notifications using Nodemailer
- Task assignment alerts
- Deadline reminders

### Analytics & Dashboard

- Task progress tracking
- Project completion statistics
- User activity metrics
- Performance insights

## 🛠️ Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Socket.io** - Real-time communication
- **Multer** - File upload handling
- **Cloudinary** - Cloud file storage
- **Nodemailer** - Email service
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation

### Frontend

- **React** - UI library
- **Redux Toolkit** - State management
- **Tailwind CSS** - Styling
- **Socket.io Client** - Real-time updates
- **Recharts** - Data visualization
- **React Router** - Navigation
- **React Hook Form** - Form handling
- **React Beautiful DnD** - Drag and drop

## 📁 Project Structure

```
├── backend/                    # Backend Node.js application
│   ├── models/                 # Database models
│   │   ├── User.js            # User model
│   │   ├── Project.js         # Project model
│   │   ├── Task.js            # Task model
│   │   └── Notification.js    # Notification model
│   ├── routes/                 # API routes
│   │   ├── auth.js            # Authentication routes
│   │   ├── users.js           # User management routes
│   │   ├── projects.js        # Project routes
│   │   ├── tasks.js           # Task routes
│   │   ├── notifications.js   # Notification routes
│   │   └── uploads.js         # File upload routes
│   ├── middleware/             # Custom middleware
│   │   └── auth.js            # Authentication middleware
│   ├── utils/                  # Utility functions
│   │   └── emailService.js    # Email service
│   ├── socket/                 # Socket.io handlers
│   │   └── socketHandlers.js  # Real-time event handlers
│   ├── server.js               # Main server file
│   ├── package.json            # Backend dependencies
│   └── README.md               # Backend documentation
├── frontend/                   # Frontend React application
│   ├── public/                 # Public assets
│   │   └── index.html         # Main HTML file
│   ├── src/                    # Source code
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── store/             # Redux store
│   │   │   ├── slices/        # Redux slices
│   │   │   └── index.js       # Store configuration
│   │   ├── services/          # API services
│   │   ├── contexts/          # React contexts
│   │   ├── utils/             # Utility functions
│   │   ├── App.js             # Main app component
│   │   └── index.js           # Entry point
│   ├── package.json            # Frontend dependencies
│   ├── tailwind.config.js      # Tailwind configuration
│   └── postcss.config.js       # PostCSS configuration
├── package.json                # Root package.json
└── README.md                   # Project documentation
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Cloudinary account
- Email service (Gmail recommended)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd project-management-platform
   ```

2. **Install backend dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**

   - Copy `backend/env.example` to `backend/.env`
   - Fill in your configuration values:
     ```env
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/project-management
     JWT_SECRET=your-super-secret-jwt-key
     JWT_REFRESH_SECRET=your-super-secret-refresh-key
     CLOUDINARY_CLOUD_NAME=your-cloud-name
     CLOUDINARY_API_KEY=your-api-key
     CLOUDINARY_API_SECRET=your-api-secret
     EMAIL_HOST=smtp.gmail.com
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASS=your-app-password
     ```

5. **Start the backend server**

   ```bash
   cd backend
   npm run dev
   ```

6. **Start the frontend application**

   ```bash
   cd frontend
   npm start
   ```

7. **Access the application**
   - Backend API: `http://localhost:5000`
   - Frontend: `http://localhost:3000`
   - Health check: `http://localhost:5000/api/health`

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile

### Project Endpoints

- `GET /api/projects` - Get user's projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/invite` - Invite team member
- `DELETE /api/projects/:id/members/:userId` - Remove team member

### Task Endpoints

- `GET /api/tasks` - Get tasks with filters
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment
- `PUT /api/tasks/:id/status` - Update task status
- `POST /api/tasks/:id/assign` - Assign task

### User Endpoints

- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `PUT /api/users/:id/password` - Change password
- `DELETE /api/users/:id` - Deactivate user
- `GET /api/users/me/stats` - Get user statistics

### Notification Endpoints

- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### File Upload Endpoints

- `POST /api/uploads/avatar` - Upload user avatar
- `POST /api/uploads/task-attachment` - Upload task file
- `POST /api/uploads/project-files` - Upload multiple files
- `DELETE /api/uploads/:filename` - Delete file

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet security headers
- Role-based access control

## 📊 Real-time Features

- Live task updates
- Real-time notifications
- User presence indicators
- Live collaboration
- Instant status changes

## 🎨 Frontend Features

- Modern, responsive UI with Tailwind CSS
- Redux Toolkit for state management
- Real-time updates with Socket.io
- Form handling with React Hook Form
- Drag and drop functionality
- Beautiful charts and analytics
- Mobile-responsive design

## 🧪 Testing

### Backend Testing

```bash
cd backend
npm test
```

### Frontend Testing

```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment

1. Set environment variables in production
2. Use MongoDB Atlas for database
3. Configure Cloudinary for file storage
4. Set up production email service
5. Deploy to platforms like Heroku, AWS, or DigitalOcean

### Frontend Deployment

1. Build the production bundle: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3
3. Configure environment variables
4. Set up custom domain if needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Roadmap

- [x] Backend API with Express
- [x] Frontend React application
- [x] Real-time collaboration
- [x] File upload system
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Time tracking features
- [ ] Integration with external tools
- [ ] Advanced reporting
- [ ] Team collaboration tools
- [ ] API rate limiting improvements
- [ ] Performance optimizations

## 🎯 Demo

The application includes demo credentials for testing:

- **Email:** demo@example.com
- **Password:** demo123

## 📱 Screenshots

_Screenshots will be added here once the application is fully functional_

---

**Note**: This is a comprehensive full-stack project management platform. Both backend and frontend are fully implemented with modern technologies and best practices.
