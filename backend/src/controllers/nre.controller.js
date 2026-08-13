const nreService = require('../services/nreWeekService');

exports.getScenarioLibrary = async (req, res, next) => {
  try {
    const data = await nreService.getScenarioLibrary(req.user.id);
    res.json({ success: true, data, message: 'Scenario library' });
  } catch (err) {
    next(err);
  }
};

exports.getWeekWorkspace = async (req, res, next) => {
  try {
    const weekId = Number(req.params.weekId);
    const data = await nreService.getWeekWorkspace(req.user.id, weekId);
    res.json({ success: true, data, message: 'Week workspace' });
  } catch (err) {
    next(err);
  }
};

exports.getWeekProgress = async (req, res, next) => {
  try {
    const weekId = Number(req.params.weekId);
    const data = await nreService.getWeekProgress(req.user.id, weekId);
    res.json({ success: true, data, message: 'Week progress' });
  } catch (err) {
    next(err);
  }
};

exports.markBriefViewed = async (req, res, next) => {
  try {
    const weekId = Number(req.params.weekId);
    const data = await nreService.markBriefViewed(req.user.id, weekId);
    res.json({ success: true, data, message: 'Brief marked viewed' });
  } catch (err) {
    next(err);
  }
};

exports.getWeekLockStatus = async (req, res, next) => {
  try {
    const weekId = Number(req.params.weekId);
    const data = await nreService.getWeekLockStatus(req.user.id, weekId);
    res.json({ success: true, data, message: 'Week lock status' });
  } catch (err) {
    next(err);
  }
};
