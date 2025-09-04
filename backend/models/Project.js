const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Project owner is required']
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'member', 'viewer'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['active', 'completed', 'on-hold', 'cancelled'],
    default: 'active'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search functionality
projectSchema.index({ title: 'text', description: 'text' });

// Virtual for member count
projectSchema.virtual('memberCount').get(function() {
  return this.members.length + 1; // +1 for owner
});

// Method to check if user is member
projectSchema.methods.isMember = function(userId) {
  if (this.owner.toString() === userId.toString()) return true;
  return this.members.some(member => member.user.toString() === userId.toString());
};

// Method to check if user has role
projectSchema.methods.hasRole = function(userId, role) {
  if (this.owner.toString() === userId.toString()) return true;
  const member = this.members.find(m => m.user.toString() === userId.toString());
  return member && member.role === role;
};

// Method to add member
projectSchema.methods.addMember = function(userId, role = 'member') {
  if (!this.isMember(userId)) {
    this.members.push({ user: userId, role });
    return true;
  }
  return false;
};

// Method to remove member
projectSchema.methods.removeMember = function(userId) {
  if (this.owner.toString() === userId.toString()) return false;
  this.members = this.members.filter(m => m.user.toString() !== userId.toString());
  return true;
};

module.exports = mongoose.model('Project', projectSchema);
