/*
  server.js
  - Small Express API providing /api/signup and /api/login
  - Stores users in a local SQLite database (users.db)
  - Uses bcryptjs for password hashing (no native addons)
  - Serves static files from project root so frontend can be opened via the same server
*/

const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(session({
  secret: 'your-secret-key', // Change this in production
  resave: false,
  saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend files from project root
app.use(express.static(path.join(__dirname)));

// Passport configuration
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'your-google-client-id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret',
    callbackURL: '/auth/google/callback'
  },
  function(accessToken, refreshToken, profile, done) {
    // Here you would find or create a user in your database
    // For demo, we'll just return the profile
    return done(null, profile);
  }
));

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID || 'your-github-client-id',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || 'your-github-client-secret',
    callbackURL: '/auth/github/callback'
  },
  function(accessToken, refreshToken, profile, done) {
    // Here you would find or create a user in your database
    // For demo, we'll just return the profile
    return done(null, profile);
  }
));

passport.serializeUser(function(user, done) {
  done(null, user);
});

passport.deserializeUser(function(user, done) {
  done(null, user);
});

// Google OAuth routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  function(req, res) {
    // Successful authentication, redirect to welcome page with user data
    const user = {
      id: req.user.id,
      name: req.user.displayName,
      email: req.user.emails[0].value
    };
    const userJson = encodeURIComponent(JSON.stringify(user));
    res.redirect(`/welcome.html?user=${userJson}`);
  }
);

// GitHub OAuth routes
app.get('/auth/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

app.get('/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/' }),
  function(req, res) {
    // Successful authentication, redirect to welcome page with user data
    const user = {
      id: req.user.id,
      name: req.user.displayName || req.user.username,
      email: req.user.emails[0].value
    };
    const userJson = encodeURIComponent(JSON.stringify(user));
    res.redirect(`/welcome.html?user=${userJson}`);
  }
);

// Utility: simple email validation
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Signup endpoint
app.post('/api/signup', (req, res) => {
  console.log('Signup request received:', req.body);
  const { name, email, password } = req.body || {};

  // Basic server-side validations (same rules as client)
  if (!name || name.trim().length < 3) return res.status(400).json({ error: 'Name must be at least 3 characters.' });
  if (!email || !isValidEmail(email)) return res.status(400).json({ error: 'Valid email is required.' });
  if (!password || password.length < 6) return res.status(500).json({ error: 'Password must be at least 6 characters.' });

  // Check if user already exists
  const checkSql = 'SELECT id FROM users WHERE email = ? LIMIT 1';
  db.get(checkSql, [email.toLowerCase()], (err, row) => {
    if (err) {
      console.error('Database error on check:', err);
      return res.status(500).json({ error: 'Database error.' });
    }
    if (row) {
      console.log('Email already exists:', email);
      return res.status(409).json({ error: 'Email already registered.' });
    }

    // Hash the password and insert user
    const hash = bcrypt.hashSync(password, 10);
    const insertSql = 'INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, datetime("now"))';
    db.run(insertSql, [name.trim(), email.toLowerCase(), hash], function (err) {
      if (err) {
        console.error('Insert error:', err);
        return res.status(500).json({ error: 'Failed to create user.' });
      }
      console.log('User created:', this.lastID);
      return res.status(201).json({ message: 'User created', userId: this.lastID });
    });
  });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  console.log('Login request received:', req.body);
  const { email, password } = req.body || {};
  if (!email || !isValidEmail(email)) return res.status(400).json({ error: 'Valid email required.' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const sql = 'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1';
  db.get(sql, [email.toLowerCase()], (err, user) => {
    if (err) {
      console.error('Database error on login:', err);
      return res.status(500).json({ error: 'Database error.' });
    }
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // Compare password
    const match = bcrypt.compareSync(password, user.password_hash);
    if (!match) {
      console.log('Password mismatch for:', email);
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    console.log('Login successful for:', email);
    // Successful login (in production issue a JWT or session)
    return res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email } });
  });
});

// Lightweight endpoint to list users (for local testing only)
app.get('/api/users', (req, res) => {
  db.all('SELECT id, name, email, created_at FROM users ORDER BY id DESC LIMIT 100', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    res.json({ users: rows });
  });
});

// Fallback: send index.html for client-side routing (optional)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
