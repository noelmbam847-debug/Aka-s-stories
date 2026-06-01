const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const STORIES_PATH = path.join(__dirname, 'stories.json');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';

function readStories() {
  try {
    const raw = fs.readFileSync(STORIES_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeStories(stories) {
  fs.writeFileSync(STORIES_PATH, JSON.stringify(stories, null, 2), 'utf8');
}

app.post('/api/login', (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ message: 'Missing password' });
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ message: 'Invalid password' });
  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

app.get('/api/stories', (req, res) => {
  const stories = readStories();
  res.json(stories);
});

function authenticate(req, res, next) {
  const auth = req.headers.authorization || '';
  const m = auth.match(/^Bearer\s+(.+)$/);
  if (!m) return res.status(401).json({ message: 'Missing token' });
  const token = m[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

app.post('/api/stories', authenticate, (req, res) => {
  const { title, author, type, age, description, imageUrl, audioUrl } = req.body || {};
  if (!title || !author || !type || !age || !description) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  const stories = readStories();
  const newStory = { title, author, type, age, description, imageUrl, audioUrl };
  stories.unshift(newStory);
  writeStories(stories);
  res.status(201).json(newStory);
});

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
