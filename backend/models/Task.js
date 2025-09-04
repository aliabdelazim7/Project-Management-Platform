const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Task description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'review', 'done'],
    default: 'todo'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator is required']
  },
  deadline: {
    type: Date
  },
  estimatedHours: {
    type: Number,
    min: 0
  },
  actualHours: {
    type: Number,
    min: 0
  },
  attachments: [{
    filename: String,
    originalName: String,
    url: String,
    size: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: {
      type: String,
      required: true,
      maxlength: [1000, 'Comment cannot be more than 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }],
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for search and filtering
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ status: 1, projectId: 1 });
taskSchema.index({ assignee: 1, status: 1 });
taskSchema.index({ deadline: 1, status: 1 });

// Virtual for overdue status
taskSchema.virtual('isOverdue').get(function() {
  if (!this.deadline || this.status === 'done') return false;
  return new Date() > this.deadline;
});

// Virtual for completion percentage
taskSchema.virtual('completionPercentage').get(function() {
  const statusValues = { 'todo': 0, 'in-progress': 25, 'review': 75, 'done': 100 };
  return statusValues[this.status] || 0;
});

// Method to add comment
taskSchema.methods.addComment = function(userId, text) {
  this.comments.push({ user: userId, text });
  return this.comments[this.comments.length - 1];
};

// Method to update status
taskSchema.methods.updateStatus = function(newStatus) {
  this.status = newStatus;
  if (newStatus === 'done') {
    this.completedAt = new Date();
  }
  return this;
};

// Method to assign task
taskSchema.methods.assignTo = function(userId) {
  this.assignee = userId;
  this.assignedAt = new Date();
  return this;
};

module.exports = mongoose.model('Task', taskSchema);
