const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/response');

exports.getProjects = async (req, res) => {
  const query = req.user.role === 'Admin' ? {} : { members: req.user._id };
  const projects = await Project.find(query)
    .populate('createdBy', 'name email role')
    .populate('members', 'name email role')
    .sort({ createdAt: -1 });

  return successResponse(res, 200, 'Projects fetched', { projects });
};

exports.createProject = async (req, res) => {
  const { title, description } = req.body;
  if (!title || !description) {
    return errorResponse(res, 400, 'Project title and description are required');
  }

  const project = await Project.create({
    title,
    description,
    createdBy: req.user._id,
    members: [req.user._id]
  });

  const populatedProject = await Project.findById(project._id)
    .populate('createdBy', 'name email role')
    .populate('members', 'name email role');

  return successResponse(res, 201, 'Project created', { project: populatedProject });
};

exports.updateProject = async (req, res) => {
  const { id } = req.params;
  const { title, description, members } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid project id');
  }

  const project = await Project.findById(id);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && project.createdBy.toString() !== req.user._id.toString()) {
    return errorResponse(res, 403, 'Forbidden: insufficient permissions');
  }

  if (title) project.title = title;
  if (description) project.description = description;

  if (members) {
    if (!Array.isArray(members)) {
      return errorResponse(res, 400, 'Members must be an array of user ids');
    }

    const validMemberIds = members.filter((memberId) => mongoose.Types.ObjectId.isValid(memberId));
    const users = await User.find({ _id: { $in: validMemberIds } }).select('_id');
    project.members = Array.from(new Set([project.createdBy.toString(), ...users.map((user) => user._id.toString())]));
  }

  await project.save();
  const populatedProject = await Project.findById(project._id)
    .populate('createdBy', 'name email role')
    .populate('members', 'name email role');

  return successResponse(res, 200, 'Project updated', { project: populatedProject });
};

exports.deleteProject = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid project id');
  }

  const project = await Project.findById(id);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && project.createdBy.toString() !== req.user._id.toString()) {
    return errorResponse(res, 403, 'Forbidden: insufficient permissions');
  }

  await project.deleteOne();
  return successResponse(res, 200, 'Project deleted', {});
};

exports.inviteProjectMember = async (req, res) => {
  const { id } = req.params;
  const { email } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid project id');
  }

  if (!email) {
    return errorResponse(res, 400, 'Member email is required');
  }

  const project = await Project.findById(id);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && project.createdBy.toString() !== req.user._id.toString()) {
    return errorResponse(res, 403, 'Forbidden: insufficient permissions');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  if (project.members.some((memberId) => memberId.toString() === user._id.toString())) {
    return errorResponse(res, 400, 'User is already a project member');
  }

  project.members.push(user._id);
  await project.save();

  const populatedProject = await Project.findById(project._id)
    .populate('createdBy', 'name email role')
    .populate('members', 'name email role');

  return successResponse(res, 200, 'Member invited', { project: populatedProject });
};
