import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../../../../picturesofbp/logowalangbg.png';

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setShowDropdown(false);
    navigate('/');
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const handleMenuHover = (menu) => {
    setActiveDropdown(menu);
  };

  const handleMenuLeave = () => {
    setActiveDropdown(null);
  };

  return (
    <nav className="header">
      <div className="header-content">
        {/* Logo & Brand */}
        <Link to="/" className="header-brand">
          <img src={logo} alt="PiperSmart Logo" className="header-logo" />
          <h1>PiperSmart</h1>
        </Link>

        {/* Navigation Menu */}
        <ul className="header-menu">
          <li><a href="/">Home</a></li>
          <li><Link to="/about">About Us</Link></li>
          <li><Link to="/forum">💬 Community Forum</Link></li>
          <li className="menu-item-with-dropdown" onMouseEnter={() => handleMenuHover('features')} onMouseLeave={handleMenuLeave}>
            <a href="/#features">Features</a>
            {activeDropdown === 'features' && (
              <div className="nav-dropdown">
                <Link to="/leaf-analysis">Leaf Analysis</Link>
                <Link to="/weather">Weather</Link>
                <Link to="/macro-mapping">Macromapping</Link>
              </div>
            )}
          </li>
          <li><a href="/#how-it-works">How It Works</a></li>
          <li><Link to="/Contact">Contact</Link></li>
        </ul>

        {/* Right Section - Conditional Rendering */}
        <div className="header-actions">
          <input type="text" placeholder="Search..." className="header-search" />

          {!isLoggedIn ? (
            /* Non-Logged-In User */
            <div className="header-auth-buttons">
              <Link to="/login" className="btn-login">
                Login
              </Link>
              <Link to="/register" className="btn-register">
                Register
              </Link>
            </div>
          ) : (
            /* Logged-In User */
            <div className="header-user-section">
              <div className="user-profile" onClick={toggleDropdown}>
                <div className="user-avatar">
                  {user?.firstName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="user-info">
                  <p className="user-name">{user?.firstName} {user?.lastName}</p>
                  <p className="user-email">{user?.email}</p>
                </div>
                <span className={`dropdown-arrow ${showDropdown ? 'open' : ''}`}>▼</span>
              </div>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div className="dropdown-menu">
                  <Link to="/profile" className="dropdown-item">
                    👤 My Profile
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout-btn" onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
