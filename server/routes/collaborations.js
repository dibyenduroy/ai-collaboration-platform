const express = require('express');
const db = require('../database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get collaborations for a post
router.get('/post/:postId', (req, res) => {
  try {
    const collaborations = db.prepare(`
      SELECT c.*, u.username, u.role, u.avatar_url, u.bio
      FROM collaborations c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at DESC
    `).all(req.params.postId);

    res.json(collaborations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Request collaboration
router.post('/', auth, (req, res) => {
  try {
    const { post_id, role, message } = req.body;

    if (!post_id || !role) {
      return res.status(400).json({ error: 'Please provide post_id and role' });
    }

    // Check if post exists
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(post_id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if already requested
    const existing = db.prepare('SELECT * FROM collaborations WHERE post_id = ? AND user_id = ?').get(post_id, req.user.id);
    if (existing) {
      return res.status(400).json({ error: 'Collaboration request already exists' });
    }

    const stmt = db.prepare(`
      INSERT INTO collaborations (post_id, user_id, role, message, status)
      VALUES (?, ?, ?, ?, 'pending')
    `);
    const result = stmt.run(post_id, req.user.id, role, message || '');

    const collaboration = db.prepare(`
      SELECT c.*, u.username, u.role, u.avatar_url, u.bio
      FROM collaborations c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(collaboration);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update collaboration status (accept/reject)
router.put('/:id', auth, (req, res) => {
  try {
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const collaboration = db.prepare('SELECT * FROM collaborations WHERE id = ?').get(req.params.id);
    if (!collaboration) {
      return res.status(404).json({ error: 'Collaboration not found' });
    }

    // Check if user is the post author
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(collaboration.post_id);
    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const stmt = db.prepare('UPDATE collaborations SET status = ? WHERE id = ?');
    stmt.run(status, req.params.id);

    const updated = db.prepare(`
      SELECT c.*, u.username, u.role, u.avatar_url, u.bio
      FROM collaborations c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(req.params.id);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's collaboration requests
router.get('/my-requests', auth, (req, res) => {
  try {
    const collaborations = db.prepare(`
      SELECT c.*, p.title as post_title, p.category, u.username as post_author
      FROM collaborations c
      JOIN posts p ON c.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE c.user_id = ?
      ORDER BY c.created_at DESC
    `).all(req.user.id);

    res.json(collaborations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
