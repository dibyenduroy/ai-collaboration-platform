import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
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
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🤝</span>
          <span className="brand-text">AI Collaboration</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/posts" className="nav-link">Explore</Link>
          
          {user ? (
            <>
              <Link to="/create-post" className="nav-link">Create Post</Link>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <div className="user-menu">
                <Link to={`/profile/${user.id}`} className="user-info">
                  <span className="role-badge">{getRoleBadge(user.role)}</span>
                  <span className="username">{user.username}</span>
                </Link>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
