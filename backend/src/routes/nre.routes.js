const express = require('express');
const router = express.Router();
const nreController = require('../controllers/nre.controller');

// Mock auth middleware for now
router.use((req, res, next) => {
  req.user = { id: 1, role: 'trainee', nreAccessStatus: 'active' };
  next();
});

router.get('/trainee/scenario-library', nreController.getScenarioLibrary);
router.get('/trainee/weeks/:weekId/workspace', nreController.getWeekWorkspace);
router.get('/trainee/weeks/:weekId/progress', nreController.getWeekProgress);
router.post('/trainee/weeks/:weekId/brief/viewed', nreController.markBriefViewed);
router.get('/trainee/weeks/:weekId/lock-status', nreController.getWeekLockStatus);

module.exports = router;
