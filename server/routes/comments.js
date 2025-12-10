const express = require('express');
const db = require('../database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get comments for a post
router.get('/post/:postId', (req, res) => {
  try {
    const comments = db.prepare(`
      SELECT c.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(req.params.postId);

    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create comment
router.post('/', auth, (req, res) => {
  try {
    const { post_id, content, parent_id } = req.body;

    if (!post_id || !content) {
      return res.status(400).json({ error: 'Please provide post_id and content' });
    }

    const stmt = db.prepare(`
      INSERT INTO comments (post_id, author_id, content, parent_id)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(post_id, req.user.id, content, parent_id || null);

    const comment = db.prepare(`
      SELECT c.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update comment
router.put('/:id', auth, (req, res) => {
  try {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (comment.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { content } = req.body;
    const stmt = db.prepare('UPDATE comments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(content, req.params.id);

    const updatedComment = db.prepare(`
      SELECT c.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `).get(req.params.id);

    res.json(updatedComment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete comment
router.delete('/:id', auth, (req, res) => {
  try {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (comment.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like/Unlike comment
router.post('/:id/like', auth, (req, res) => {
  try {
    const existingLike = db.prepare('SELECT * FROM comment_likes WHERE comment_id = ? AND user_id = ?').get(req.params.id, req.user.id);
    
    if (existingLike) {
      db.prepare('DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?').run(req.params.id, req.user.id);
      db.prepare('UPDATE comments SET likes = likes - 1 WHERE id = ?').run(req.params.id);
    } else {
      db.prepare('INSERT INTO comment_likes (comment_id, user_id) VALUES (?, ?)').run(req.params.id, req.user.id);
      db.prepare('UPDATE comments SET likes = likes + 1 WHERE id = ?').run(req.params.id);
    }

    const comment = db.prepare('SELECT likes FROM comments WHERE id = ?').get(req.params.id);
    res.json({ likes: comment.likes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
