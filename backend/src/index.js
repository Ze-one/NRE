const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_PATH = path.join(__dirname, 'users.json');

function readUsers() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeUsers(users) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(users, null, 2));
}

app.get('/api/users', (req, res) => {
  const users = readUsers();
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const users = readUsers();
  const { name, email, role, track } = req.body;
  const id = `u-${Date.now()}`;
  const newUser = { id, name, email, role, track, unlockAll: false };
  users.push(newUser);
  writeUsers(users);
  res.status(201).json(newUser);
});

app.post('/api/users/:id/unlock', (req, res) => {
  const users = readUsers();
  const id = req.params.id;
  const { unlockAll } = req.body;
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  users[idx].unlockAll = Boolean(unlockAll);
  writeUsers(users);
  res.json(users[idx]);
});

app.post('/api/login', (req, res) => {
  const { email } = req.body;
  const users = readUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

const port = process.env.PORT || 5174;
app.listen(port, () => console.log(`User API running on http://localhost:${port}`));
