const express = require('express');
const db = require('../database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all users
router.get('/', (req, res) => {
  try {
    const { role, search } = req.query;
    let query = 'SELECT id, username, email, role, bio, avatar_url, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (username LIKE ? OR bio LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const users = db.prepare(query).all(...params);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', (req, res) => {
  try {
    const user = db.prepare('SELECT id, username, email, role, bio, avatar_url, created_at FROM users WHERE id = ?').get(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user stats
    const postCount = db.prepare('SELECT COUNT(*) as count FROM posts WHERE author_id = ?').get(req.params.id).count;
    const commentCount = db.prepare('SELECT COUNT(*) as count FROM comments WHERE author_id = ?').get(req.params.id).count;

    res.json({ ...user, stats: { posts: postCount, comments: commentCount } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:id', auth, (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.id)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { username, bio, avatar_url } = req.body;
    const stmt = db.prepare('UPDATE users SET username = ?, bio = ?, avatar_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(username, bio, avatar_url, req.params.id);

    const user = db.prepare('SELECT id, username, email, role, bio, avatar_url, created_at FROM users WHERE id = ?').get(req.params.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
