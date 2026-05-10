const Task = require('../models/Task');
const Project = require('../models/Project');
const { successResponse } = require('../utils/response');

exports.stats = async (req, res) => {
  const projectFilter = req.user.role === 'Admin' ? {} : { members: req.user._id };
  const taskFilter = req.user.role === 'Admin' ? {} : { assignedTo: req.user._id };

  const totalProjects = await Project.countDocuments(projectFilter);
  const totalTasks = await Task.countDocuments(taskFilter);
  const completedTasks = await Task.countDocuments({ ...taskFilter, status: 'Done' });
  const pendingTasks = await Task.countDocuments({ ...taskFilter, status: { $ne: 'Done' } });
  const overdueTasks = await Task.countDocuments({
    ...taskFilter,
    dueDate: { $lt: new Date() },
    status: { $ne: 'Done' }
  });

  const recentTasks = await Task.find(taskFilter)
    .populate('project', 'title')
    .populate('assignedTo', 'name email')
    .sort({ createdAt: -1 })
    .limit(5);

  return successResponse(res, 200, 'Dashboard stats fetched', {
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    recentTasks
  });
};
