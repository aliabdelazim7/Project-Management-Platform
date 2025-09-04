const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true, 
    trim: true, 
    maxlength: 100 
  },
  message: { 
    type: String, 
    required: true, 
    trim: true, 
    maxlength: 500 
  },
  type: { 
    type: String, 
    enum: ['task-assigned', 'task-updated', 'project-invite', 'deadline-reminder', 'comment', 'system'], 
    default: 'system' 
  },
  isRead: { 
    type: Boolean, 
    default: false 
  },
  relatedEntity: { 
    type: { 
      type: String, 
      enum: ['task', 'project', 'comment', 'user'] 
    }, 
    id: { 
      type: mongoose.Schema.Types.ObjectId 
    } 
  },
  actionUrl: { 
    type: String 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    default: 'medium' 
  },
  expiresAt: { 
    type: Date 
  }
}, { timestamps: true });

// Indexes for better query performance
notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

// Virtual for notification age
notificationSchema.virtual('age').get(function() {
  const now = new Date();
  const diffInHours = Math.floor((now - this.createdAt) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
  
  const diffInMonths = Math.floor(diffInDays / 30);
  return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
});

// Static methods for creating specific notification types
notificationSchema.statics.createTaskAssignedNotification = function(userId, taskId, taskTitle, assignerName) {
  return this.create({
    userId,
    title: 'Task Assigned',
    message: `You have been assigned to "${taskTitle}" by ${assignerName}`,
    type: 'task-assigned',
    relatedEntity: { type: 'task', id: taskId },
    actionUrl: `/tasks/${taskId}`,
    priority: 'medium'
  });
};

notificationSchema.statics.createTaskUpdatedNotification = function(userId, taskId, taskTitle, updaterName) {
  return this.create({
    userId,
    title: 'Task Updated',
    message: `Task "${taskTitle}" has been updated by ${updaterName}`,
    type: 'task-updated',
    relatedEntity: { type: 'task', id: taskId },
    actionUrl: `/tasks/${taskId}`,
    priority: 'low'
  });
};

notificationSchema.statics.createProjectInviteNotification = function(userId, projectId, projectTitle, inviterName) {
  return this.create({
    userId,
    title: 'Project Invitation',
    message: `You have been invited to join "${projectTitle}" by ${inviterName}`,
    type: 'project-invite',
    relatedEntity: { type: 'project', id: projectId },
    actionUrl: `/projects/${projectId}`,
    priority: 'high'
  });
};

notificationSchema.statics.createDeadlineReminderNotification = function(userId, taskId, taskTitle, deadline, projectTitle) {
  return this.create({
    userId,
    title: 'Deadline Reminder',
    message: `Task "${taskTitle}" in "${projectTitle}" is due ${deadline}`,
    type: 'deadline-reminder',
    relatedEntity: { type: 'task', id: taskId },
    actionUrl: `/tasks/${taskId}`,
    priority: 'high',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Expire after 24 hours
  });
};

notificationSchema.statics.createCommentNotification = function(userId, taskId, taskTitle, commenterName) {
  return this.create({
    userId,
    title: 'New Comment',
    message: `${commenterName} commented on task "${taskTitle}"`,
    type: 'comment',
    relatedEntity: { type: 'task', id: taskId },
    actionUrl: `/tasks/${taskId}`,
    priority: 'low'
  });
};

// Instance methods
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  return this.save();
};

notificationSchema.methods.markAsUnread = function() {
  this.isRead = false;
  return this.save();
};

// Ensure virtual fields are serialized
notificationSchema.set('toJSON', { virtuals: true });
notificationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Notification', notificationSchema);
