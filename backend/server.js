const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// In-memory database (replace with real database in production)
const users = [];

// Helper functions
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Middleware to authenticate requests
const authenticate = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  const user = users.find(u => u.id === decoded.id);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  req.user = user;
  next();
};

// Routes
// Get current user
app.get('/api/auth/me', authenticate, (req, res) => {
  const { password, ...userWithoutPassword } = req.user;
  res.json(userWithoutPassword);
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = generateToken(user);
  
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword, token });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  const { email, password, username } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({ error: 'Email, username and password are required' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  if (users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  
  const newUser = {
    id: Date.now().toString(),
    email,
    username,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
    avatar: null,
    level: 1,
    experience: 0,
    achievements: [],
    skills: []
  };

  users.push(newUser);

  const token = generateToken(newUser);
  
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json({ user: userWithoutPassword, token });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// Update user profile
app.put('/api/auth/profile', authenticate, async (req, res) => {
  const { username, avatar, skills } = req.body;
  const user = users.find(u => u.id === req.user.id);
  
  if (username && username !== user.username) {
    if (users.find(u => u.username === username && u.id !== user.id)) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    user.username = username;
  }
  
  if (avatar !== undefined) {
    user.avatar = avatar;
  }
  
  if (skills !== undefined) {
    user.skills = skills;
  }
  
  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// Get user stats
app.get('/api/user/stats/:userId', (req, res) => {
  const user = users.find(u => u.id === req.params.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    username: user.username,
    level: user.level,
    experience: user.experience,
    achievements: user.achievements,
    skills: user.skills,
    joinedAt: user.createdAt
  });
});

// Add experience points
app.post('/api/user/experience', authenticate, (req, res) => {
  const { points, activity } = req.body;
  const user = users.find(u => u.id === req.user.id);
  
  user.experience += points;
  
  // Level up logic
  const expForNextLevel = user.level * 100;
  if (user.experience >= expForNextLevel) {
    user.level += 1;
    user.experience -= expForNextLevel;
  }
  
  res.json({
    level: user.level,
    experience: user.experience,
    activity
  });
});

// Get all users (leaderboard)
app.get('/api/users/leaderboard', (req, res) => {
  const leaderboard = users
    .map(u => ({
      id: u.id,
      username: u.username,
      level: u.level,
      experience: u.experience,
      avatar: u.avatar
    }))
    .sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      return b.experience - a.experience;
    })
    .slice(0, 10);
  
  res.json(leaderboard);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API endpoints:`);
  console.log(`   GET    /api/auth/me`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   POST   /api/auth/register`);
  console.log(`   POST   /api/auth/logout`);
  console.log(`   PUT    /api/auth/profile`);
  console.log(`   GET    /api/user/stats/:userId`);
  console.log(`   POST   /api/user/experience`);
  console.log(`   GET    /api/users/leaderboard`);
  console.log(`   GET    /api/health`);
});