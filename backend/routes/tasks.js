const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { requireProjectMembership } = require('../middleware/auth');
const { sendTaskAssignmentEmail, sendDeadlineReminderEmail } = require('../utils/emailService');
const { emitTaskUpdate, emitTaskAssignment, emitCommentAdded } = require('../socket/socketHandlers');

const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all tasks for the authenticated user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, priority, assignee, projectId, search, page = 1, limit = 20 } = req.query;
    
    const query = {};
    
    // Filter by project if specified
    if (projectId) {
      query.projectId = projectId;
    } else {
      // Get projects where user is a member
      const userProjects = await Project.find({
        $or: [
          { owner: userId },
          { 'members.user': userId }
        ]
      }).select('_id');
      
      query.projectId = { $in: userProjects.map(p => p._id) };
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Filter by priority
    if (priority) {
      query.priority = priority;
    }
    
    // Filter by assignee
    if (assignee) {
      if (assignee === 'me') {
        query.assignee = userId;
      } else {
        query.assignee = assignee;
      }
    }
    
    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }
    
    const skip = (page - 1) * limit;
    
    const tasks = await Task.find(query)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('projectId', 'title')
      .populate('comments.user', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Task.countDocuments(query);
    
    res.json({
      tasks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error getting tasks' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get task by ID
// @access  Private (project member)
router.get('/:id', requireProjectMembership, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('projectId', 'title description')
      .populate('comments.user', 'name email avatar')
      .populate('dependencies');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error getting task' });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private (project member)
router.post('/', requireProjectMembership, [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be between 1 and 2000 characters'),
  body('projectId')
    .isMongoId()
    .withMessage('Valid project ID is required'),
  body('assignee')
    .optional()
    .isMongoId()
    .withMessage('Valid assignee ID is required'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Valid deadline date is required'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { title, description, projectId, assignee, deadline, priority, tags, estimatedHours } = req.body;

    const task = new Task({
      title,
      description,
      projectId,
      assignee,
      deadline: deadline ? new Date(deadline) : undefined,
      priority: priority || 'medium',
      tags: tags || [],
      estimatedHours,
      createdBy: req.user._id
    });

    await task.save();

    // Populate references for response
    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');
    await task.populate('projectId', 'title');

    // Create notification if task is assigned
    if (assignee && assignee !== req.user._id.toString()) {
      try {
        const assigneeUser = await User.findById(assignee);
        if (assigneeUser) {
          await Notification.createTaskAssignedNotification(
            assignee,
            task._id,
            task.title,
            req.project.title,
            req.user.name
          );

          // Send email notification
          await sendTaskAssignmentEmail(
            assigneeUser.email,
            assigneeUser.name,
            task.title,
            req.project.title,
            req.user.name
          );
        }
      } catch (notificationError) {
        console.error('Failed to create notification:', notificationError);
      }
    }

    // Emit real-time update
    if (req.io) {
      emitTaskUpdate(req.io, projectId, task, 'created', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error creating task' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private (project member)
router.put('/:id', requireProjectMembership, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be between 1 and 2000 characters'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'review', 'done'])
    .withMessage('Status must be todo, in-progress, review, or done'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  body('assignee')
    .optional()
    .isMongoId()
    .withMessage('Valid assignee ID is required'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Valid deadline date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { title, description, status, priority, assignee, deadline, tags, estimatedHours, actualHours } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (assignee !== undefined) updateData.assignee = assignee;
    if (deadline !== undefined) updateData.deadline = deadline ? new Date(deadline) : undefined;
    if (tags !== undefined) updateData.tags = tags;
    if (estimatedHours !== undefined) updateData.estimatedHours = estimatedHours;
    if (actualHours !== undefined) updateData.actualHours = actualHours;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('assignee', 'name email avatar')
     .populate('createdBy', 'name email avatar')
     .populate('projectId', 'title')
     .populate('comments.user', 'name email avatar');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Handle assignee change notification
    if (assignee && assignee !== req.user._id.toString() && assignee !== task.assignee?._id?.toString()) {
      try {
        const assigneeUser = await User.findById(assignee);
        if (assigneeUser) {
          await Notification.createTaskAssignedNotification(
            assignee,
            task._id,
            task.title,
            req.project.title,
            req.user.name
          );

          // Send email notification
          await sendTaskAssignmentEmail(
            assigneeUser.email,
            assigneeUser.name,
            task.title,
            req.project.title,
            req.user.name
          );
        }
      } catch (notificationError) {
        console.error('Failed to create notification:', notificationError);
      }
    }

    // Emit real-time update
    if (req.io) {
      emitTaskUpdate(req.io, task.projectId._id, task, 'updated', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error updating task' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private (project member)
router.delete('/:id', requireProjectMembership, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const projectId = task.projectId;

    await Task.findByIdAndDelete(req.params.id);

    // Emit real-time update
    if (req.io) {
      emitTaskUpdate(req.io, projectId, task, 'deleted', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
});

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private (project member)
router.post('/:id/comments', requireProjectMembership, [
  body('text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment text must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { text } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const comment = task.addComment(req.user._id, text);
    await task.save();

    // Populate comment user
    await task.populate('comments.user', 'name email avatar');

    // Emit real-time update
    if (req.io) {
      emitCommentAdded(req.io, task.projectId, taskId, comment, {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.status(201).json({
      message: 'Comment added successfully',
      comment,
      task
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error adding comment' });
  }
});

// @route   PUT /api/tasks/:id/status
// @desc    Update task status
// @access  Private (project member)
router.put('/:id/status', requireProjectMembership, [
  body('status')
    .isIn(['todo', 'in-progress', 'review', 'done'])
    .withMessage('Status must be todo, in-progress, review, or done')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { status } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.updateStatus(status);
    await task.save();

    // Populate references for response
    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');
    await task.populate('projectId', 'title');

    // Emit real-time update
    if (req.io) {
      emitTaskUpdate(req.io, task.projectId, task, 'status_updated', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'Task status updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({ message: 'Server error updating task status' });
  }
});

// @route   POST /api/tasks/:id/assign
// @desc    Assign task to user
// @access  Private (project member)
router.post('/:id/assign', requireProjectMembership, [
  body('assigneeId')
    .isMongoId()
    .withMessage('Valid assignee ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { assigneeId } = req.body;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if assignee is a project member
    if (!req.project.isMember(assigneeId)) {
      return res.status(400).json({ message: 'User is not a member of this project' });
    }

    task.assignTo(assigneeId);
    await task.save();

    // Populate references for response
    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');
    await task.populate('projectId', 'title');

    // Create notification
    try {
      const assigneeUser = await User.findById(assigneeId);
      if (assigneeUser) {
        await Notification.createTaskAssignedNotification(
          assigneeId,
          task._id,
          task.title,
          req.project.title,
          req.user.name
        );

        // Send email notification
        await sendTaskAssignmentEmail(
          assigneeUser.email,
          assigneeUser.name,
          task.title,
          req.project.title,
          req.user.name
        );
      }
    } catch (notificationError) {
      console.error('Failed to create notification:', notificationError);
    }

    // Emit real-time update
    if (req.io) {
      emitTaskAssignment(req.io, task.projectId, task, assigneeId, {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'Task assigned successfully',
      task
    });
  } catch (error) {
    console.error('Assign task error:', error);
    res.status(500).json({ message: 'Server error assigning task' });
  }
});

module.exports = router;
