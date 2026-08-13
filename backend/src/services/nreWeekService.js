const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '../../../database/seeds/nre_week_workspaces.json');

function readSeed() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

exports.getScenarioLibrary = async (userId) => {
  const data = readSeed();
  return data.map((w) => ({ id: w.weekId, title: w.week.title, weekNumber: w.week.weekNumber }));
};

exports.getWeekWorkspace = async (userId, weekId) => {
  const data = readSeed();
  const workspace = data.find((w) => w.weekId === Number(weekId));
  if (!workspace) throw Object.assign(new Error('Week workspace not found'), { status: 404 });
  return workspace;
};

exports.getWeekProgress = async (userId, weekId) => {
  const data = readSeed();
  const workspace = data.find((w) => w.weekId === Number(weekId));
  if (!workspace) throw Object.assign(new Error('Week not found'), { status: 404 });
  return { progress: workspace.week.progress };
};

exports.markBriefViewed = async (userId, weekId) => {
  const data = readSeed();
  const workspace = data.find((w) => w.weekId === Number(weekId));
  if (!workspace) throw Object.assign(new Error('Week not found'), { status: 404 });
  const brief = workspace.sections.find((s) => s.type === 'scenario_brief');
  if (brief) {
    brief.status = 'completed';
    brief.progress = 100;
  }
  return workspace;
};

exports.getWeekLockStatus = async (userId, weekId) => {
  const data = readSeed();
  const workspace = data.find((w) => w.weekId === Number(weekId));
  if (!workspace) throw Object.assign(new Error('Week not found'), { status: 404 });
  return { locked: false };
};
