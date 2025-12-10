const express = require('express');
const db = require('../database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all posts
router.get('/', (req, res) => {
  try {
    const { category, status, search, author_id, limit = 20, offset = 0 } = req.query;
    let query = `
      SELECT p.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (category) {
      query += ' AND p.category = ?';
      params.push(category);
    }

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    } else {
      query += ' AND p.status = "published"';
    }

    if (author_id) {
      query += ' AND p.author_id = ?';
      params.push(author_id);
    }

    if (search) {
      query += ' AND (p.title LIKE ? OR p.content LIKE ? OR p.tags LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const posts = db.prepare(query).all(...params);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single post
router.get('/:id', (req, res) => {
  try {
    const post = db.prepare(`
      SELECT p.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar, u.bio as author_bio
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = ?
    `).get(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Increment views
    db.prepare('UPDATE posts SET views = views + 1 WHERE id = ?').run(req.params.id);
    post.views += 1;

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create post
router.post('/', auth, (req, res) => {
  try {
    const { title, content, category, tags, status = 'published' } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({ error: 'Please provide title, content, and category' });
    }

    if (!['research', 'idea', 'project', 'investment', 'discussion'].includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const stmt = db.prepare(`
      INSERT INTO posts (author_id, title, content, category, tags, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(req.user.id, title, content, category, tags || '', status);

    const post = db.prepare(`
      SELECT p.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update post
router.put('/:id', auth, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { title, content, category, tags, status } = req.body;
    const stmt = db.prepare(`
      UPDATE posts 
      SET title = ?, content = ?, category = ?, tags = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(title, content, category, tags, status, req.params.id);

    const updatedPost = db.prepare(`
      SELECT p.*, u.username as author_name, u.role as author_role, u.avatar_url as author_avatar
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = ?
    `).get(req.params.id);

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete post
router.delete('/:id', auth, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like/Unlike post
router.post('/:id/like', auth, (req, res) => {
  try {
    const existingLike = db.prepare('SELECT * FROM post_likes WHERE post_id = ? AND user_id = ?').get(req.params.id, req.user.id);
    
    if (existingLike) {
      // Unlike
      db.prepare('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?').run(req.params.id, req.user.id);
      db.prepare('UPDATE posts SET likes = likes - 1 WHERE id = ?').run(req.params.id);
    } else {
      // Like
      db.prepare('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)').run(req.params.id, req.user.id);
      db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(req.params.id);
    }

    const post = db.prepare('SELECT likes FROM posts WHERE id = ?').get(req.params.id);
    res.json({ likes: post.likes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
