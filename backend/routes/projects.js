const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const User = require('../models/User');
const { requireProjectMembership, requireProjectEditAccess } = require('../middleware/auth');
const { sendProjectInviteEmail } = require('../utils/emailService');
const { emitProjectUpdate } = require('../socket/socketHandlers');

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects for the authenticated user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    
    const projects = await Project.find({
      $or: [
        { owner: userId },
        { 'members.user': userId }
      ]
    })
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar')
    .sort({ updatedAt: -1 });

    res.json({
      projects,
      count: projects.length
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error getting projects' });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private (project member)
router.get('/:id', requireProjectMembership, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ project });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Server error getting project' });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { title, description, tags, isPublic } = req.body;

    const project = new Project({
      title,
      description,
      owner: req.user._id,
      tags: tags || [],
      isPublic: isPublic || false
    });

    await project.save();

    // Populate owner and members for response
    await project.populate('owner', 'name email avatar');

    // Emit real-time update
    if (req.io) {
      emitProjectUpdate(req.io, project._id, project, 'created', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error creating project' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private (project owner or admin)
router.put('/:id', requireProjectEditAccess, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { title, description, status, tags, isPublic } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (tags !== undefined) updateData.tags = tags;
    if (isPublic !== undefined) updateData.isPublic = isPublic;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'name email avatar')
     .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Emit real-time update
    if (req.io) {
      emitProjectUpdate(req.io, project._id, project, 'updated', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Server error updating project' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private (project owner only)
router.delete('/:id', requireProjectEditAccess, async (req, res) => {
  try {
    // Only project owner can delete
    if (req.project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can delete project' });
    }

    const project = await Project.findByIdAndDelete(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Emit real-time update
    if (req.io) {
      emitProjectUpdate(req.io, project._id, project, 'deleted', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error deleting project' });
  }
});

// @route   POST /api/projects/:id/invite
// @desc    Invite user to project
// @access  Private (project owner or admin)
router.post('/:id/invite', requireProjectEditAccess, [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('role')
    .optional()
    .isIn(['admin', 'member', 'viewer'])
    .withMessage('Role must be admin, member, or viewer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { email, role = 'member' } = req.body;
    const projectId = req.params.id;

    // Check if user exists
    const invitee = await User.findOne({ email });
    if (!invitee) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is already a member
    if (req.project.isMember(invitee._id)) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    // Add member to project
    req.project.addMember(invitee._id, role);
    await req.project.save();

    // Populate the updated project
    await req.project.populate('owner', 'name email avatar');
    await req.project.populate('members.user', 'name email avatar');

    // Send invitation email
    try {
      await sendProjectInviteEmail(
        invitee.email,
        invitee.name,
        req.project.title,
        req.user.name
      );
    } catch (emailError) {
      console.error('Failed to send project invitation email:', emailError);
    }

    // Emit real-time update
    if (req.io) {
      emitProjectUpdate(req.io, projectId, req.project, 'member_added', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'User invited successfully',
      project: req.project
    });
  } catch (error) {
    console.error('Invite user error:', error);
    res.status(500).json({ message: 'Server error inviting user' });
  }
});

// @route   DELETE /api/projects/:id/members/:userId
// @desc    Remove member from project
// @access  Private (project owner or admin)
router.delete('/:id/members/:userId', requireProjectEditAccess, async (req, res) => {
  try {
    const { userId } = req.params;
    const projectId = req.params.id;

    // Cannot remove project owner
    if (req.project.owner.toString() === userId) {
      return res.status(400).json({ message: 'Cannot remove project owner' });
    }

    // Check if user is a member
    if (!req.project.isMember(userId)) {
      return res.status(400).json({ message: 'User is not a member of this project' });
    }

    // Remove member
    req.project.removeMember(userId);
    await req.project.save();

    // Populate the updated project
    await req.project.populate('owner', 'name email avatar');
    await req.project.populate('members.user', 'name email avatar');

    // Emit real-time update
    if (req.io) {
      emitProjectUpdate(req.io, projectId, req.project, 'member_removed', {
        id: req.user._id,
        name: req.user.name
      });
    }

    res.json({
      message: 'Member removed successfully',
      project: req.project
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'Server error removing member' });
  }
});

// @route   GET /api/projects/:id/search
// @desc    Search projects
// @access  Private (project member)
router.get('/:id/search', requireProjectMembership, async (req, res) => {
  try {
    const { q } = req.query;
    const projectId = req.params.id;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const projects = await Project.find({
      _id: projectId,
      $text: { $search: q }
    }).populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.json({
      projects,
      count: projects.length
    });
  } catch (error) {
    console.error('Search projects error:', error);
    res.status(500).json({ message: 'Server error searching projects' });
  }
});

module.exports = router;
