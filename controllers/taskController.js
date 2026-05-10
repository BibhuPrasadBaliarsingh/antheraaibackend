const mongoose = require('mongoose');
const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/response');

const validStatuses = ['Todo', 'In Progress', 'Review', 'Done'];

exports.getTasks = async (req, res) => {
  const query = req.user.role === 'Admin' ? {} : { assignedTo: req.user._id };
  const tasks = await Task.find(query)
    .populate('project', 'title description')
    .populate('assignedTo', 'name email')
    .sort({ createdAt: -1 });

  return successResponse(res, 200, 'Tasks fetched', { tasks });
};

exports.getProjectTasks = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid project id');
  }

  const project = await Project.findById(id);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && !project.members.some((memberId) => memberId.equals(req.user._id))) {
    return errorResponse(res, 403, 'Forbidden: you are not a member of this project');
  }

  const tasks = await Task.find({ project: id })
    .populate('project', 'title description')
    .populate('assignedTo', 'name email')
    .sort({ createdAt: -1 });

  return successResponse(res, 200, 'Project tasks fetched', { tasks });
};

exports.createProjectTask = async (req, res) => {
  req.body.project = req.params.id;
  return exports.createTask(req, res);
};

exports.createTask = async (req, res) => {
  const { title, description, project: projectId, assignedTo, status, dueDate } = req.body;

  if (!title || !description || !projectId) {
    return errorResponse(res, 400, 'Title, description and project id are required');
  }

  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return errorResponse(res, 400, 'Invalid project id');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && !project.members.some((memberId) => memberId.equals(req.user._id))) {
    return errorResponse(res, 403, 'Forbidden: you are not a member of this project');
  }

  let assignee = null;
  if (assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      return errorResponse(res, 400, 'Invalid assignee id');
    }
    assignee = await User.findById(assignedTo);
    if (!assignee) {
      return errorResponse(res, 404, 'Assigned user not found');
    }
    if (!project.members.some((memberId) => memberId.equals(assignee._id))) {
      return errorResponse(res, 400, 'Assignee must be a member of the project');
    }
  }

  if (status && !validStatuses.includes(status)) {
    return errorResponse(res, 400, 'Invalid task status');
  }

  const task = await Task.create({
    title,
    description,
    project: project._id,
    assignedTo: assignee ? assignee._id : undefined,
    status: status || 'Todo',
    dueDate: dueDate || undefined,
    createdBy: req.user._id
  });

  const populatedTask = await Task.findById(task._id)
    .populate('project', 'title')
    .populate('assignedTo', 'name email');

  return successResponse(res, 201, 'Task created', { task: populatedTask });
};

exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, assignedTo, status, dueDate } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid task id');
  }

  const task = await Task.findById(id);
  if (!task) {
    return errorResponse(res, 404, 'Task not found');
  }

  const project = await Project.findById(task.project);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && !project.members.some((memberId) => memberId.equals(req.user._id))) {
    return errorResponse(res, 403, 'Forbidden: you are not a member of this project');
  }

  if (title) task.title = title;
  if (description) task.description = description;
  if (dueDate) task.dueDate = dueDate;
  if (status) {
    if (!validStatuses.includes(status)) {
      return errorResponse(res, 400, 'Invalid task status');
    }
    task.status = status;
  }

  if (assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      return errorResponse(res, 400, 'Invalid assignee id');
    }
    const assignee = await User.findById(assignedTo);
    if (!assignee) {
      return errorResponse(res, 404, 'Assigned user not found');
    }
    task.assignedTo = assignee._id;
  }

  await task.save();
  const updatedTask = await Task.findById(task._id)
    .populate('project', 'title')
    .populate('assignedTo', 'name email');

  return successResponse(res, 200, 'Task updated', { task: updatedTask });
};

exports.deleteTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid task id');
  }

  const task = await Task.findById(id);
  if (!task) {
    return errorResponse(res, 404, 'Task not found');
  }

  await task.deleteOne();
  return successResponse(res, 200, 'Task deleted', {});
};

exports.updateTaskStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, 'Invalid task id');
  }
  if (!status || !validStatuses.includes(status)) {
    return errorResponse(res, 400, 'Invalid task status');
  }

  const task = await Task.findById(id);
  if (!task) {
    return errorResponse(res, 404, 'Task not found');
  }

  const project = await Project.findById(task.project);
  if (!project) {
    return errorResponse(res, 404, 'Project not found');
  }

  if (req.user.role !== 'Admin' && !project.members.some((memberId) => memberId.equals(req.user._id))) {
    return errorResponse(res, 403, 'Forbidden: you are not a member of this project');
  }

  task.status = status;
  await task.save();
  const updatedTask = await Task.findById(task._id)
    .populate('project', 'title')
    .populate('assignedTo', 'name email');

  return successResponse(res, 200, 'Task status updated', { task: updatedTask });
};
