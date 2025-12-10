import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', search: '' });

  useEffect(() => {
    loadPosts();
  }, [filters]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const params = { limit: 12, ...filters };
      const res = await postsAPI.getAll(params);
      setPosts(res.data);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      research: '🔬',
      idea: '💡',
      project: '🚀',
      investment: '💰',
      discussion: '💬',
    };
    return icons[category] || '📝';
  };

  const getRoleBadge = (role) => {
    const badges = {
      researcher: '🔬',
      developer: '💻',
      pm: '📊',
      investor: '💰',
    };
    return badges[role] || '👤';
  };

  return (
    <div className="home">
      <div className="hero-section">
        <h1>AI Collaboration Platform</h1>
        <p>Connect with AI Researchers, Developers, Product Managers, and Investors</p>
        <p className="hero-subtitle">Share research, ideas, projects, and investment opportunities</p>
      </div>

      <div className="filters-section">
        <div className="category-filters">
          <button
            className={`filter-btn ${filters.category === '' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: '' })}
          >
            All
          </button>
          <button
            className={`filter-btn ${filters.category === 'research' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: 'research' })}
          >
            🔬 Research
          </button>
          <button
            className={`filter-btn ${filters.category === 'idea' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: 'idea' })}
          >
            💡 Ideas
          </button>
          <button
            className={`filter-btn ${filters.category === 'project' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: 'project' })}
          >
            🚀 Projects
          </button>
          <button
            className={`filter-btn ${filters.category === 'investment' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: 'investment' })}
          >
            💰 Investments
          </button>
          <button
            className={`filter-btn ${filters.category === 'discussion' ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, category: 'discussion' })}
          >
            💬 Discussions
          </button>
        </div>
        <input
          type="text"
          placeholder="🔍 Search posts..."
          className="search-input"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </div>

      {loading ? (
        <div className="loading">Loading posts...</div>
      ) : (
        <div className="posts-grid">
          {posts.length === 0 ? (
            <div className="empty-state">
              <p>No posts found. Be the first to share something!</p>
            </div>
          ) : (
            posts.map((post) => (
              <Link to={`/posts/${post.id}`} key={post.id} className="post-card">
                <div className="post-header">
                  <span className="category-badge">
                    {getCategoryIcon(post.category)} {post.category}
                  </span>
                  <span className="post-date">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="post-title">{post.title}</h3>
                <p className="post-excerpt">
                  {post.content.substring(0, 150)}...
                </p>
                <div className="post-footer">
                  <div className="post-author">
                    <span className="author-role">{getRoleBadge(post.author_role)}</span>
                    <span className="author-name">{post.author_name}</span>
                  </div>
                  <div className="post-stats">
                    <span>👁️ {post.views}</span>
                    <span>❤️ {post.likes}</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
