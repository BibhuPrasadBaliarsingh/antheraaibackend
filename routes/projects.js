const express = require('express');
const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  inviteProjectMember
} = require('../controllers/projectController');
const { getProjectTasks, createProjectTask } = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authMiddleware);
router.get('/', getProjects);
router.post('/', createProject);
router.get('/:id/tasks', getProjectTasks);
router.post('/:id/tasks', createProjectTask);
router.post('/:id/members', inviteProjectMember);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;
