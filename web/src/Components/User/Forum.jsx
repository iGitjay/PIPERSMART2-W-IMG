import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Forum.css';

const CATEGORIES = [
  'All',
  'Disease Identification',
  'Best Practices',
  'Regional Tips',
  'Equipment & Tools',
  'Success Stories'
];

export default function Forum() {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [draftCount, setDraftCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchThreads();
    fetchDraftCount();
  }, [activeCategory, page, searchTerm]);

  const fetchThreads = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = {
        page,
        limit: 10,
        ...(activeCategory !== 'All' && { category: activeCategory }),
        ...(searchTerm && { search: searchTerm })
      };

      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/forum/threads`,
        {
          params,
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data && response.data.data) {
        setThreads(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
      } else {
        setThreads([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error fetching threads:', error);
      setThreads([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const fetchDraftCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/forum/threads/drafts/my-drafts`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (response.data && response.data.count !== undefined) {
        setDraftCount(response.data.count);
      }
    } catch (error) {
      console.error('Error fetching drafts:', error);
      setDraftCount(0);
    }
  };

  const handleLikeThread = async (threadId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/forum/threads/${threadId}/like`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      fetchThreads();
    } catch (error) {
      console.error('Error liking thread:', error);
      alert('Failed to like thread');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setPage(1);
  };

  return (
    <div className="forum-container">
      {/* Header Section */}
      <div className="forum-header">
        <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
        <div className="forum-title-section">
          <h1>💬 Community Forum</h1>
          <p>Share knowledge, discuss best practices, and learn from black pepper farmers</p>
          <Link to="/about" className="about-link">Learn more about PiperSmart →</Link>
        </div>

        {/* Draft Indicator */}
        {draftCount > 0 && (
          <div className="draft-indicator">
            📝 You have <strong>{draftCount}</strong> saved draft{draftCount !== 1 ? 's' : ''}
            <Link to="/forum/drafts" className="view-drafts-link">
              View
            </Link>
          </div>
        )}
      </div>

      {/* Create Discussion Button */}
      <div className="forum-action-bar">
        <Link to="/forum/create" className="btn-create-discussion">
          ✏️ Create New Discussion
        </Link>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => handleCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="forum-search-section">
        <input
          type="text"
          placeholder="Search discussions..."
          value={searchTerm}
          onChange={handleSearch}
          className="forum-search-input"
        />
      </div>

      {/* Threads List */}
      <div className="threads-container">
        {loading ? (
          <div className="loading-spinner">Loading discussions...</div>
        ) : threads.length === 0 ? (
          <div className="no-threads-message">
            <p>No discussions found. Be the first to start one!</p>
            <Link to="/forum/create" className="btn-start-discussion">
              Start a Discussion
            </Link>
          </div>
        ) : (
          threads.map((thread) => (
            <div key={thread._id} className="thread-card">
              {/* Thread Header */}
              <div className="thread-header">
                <div className="thread-author-info">
                  <div className="author-avatar">
                    {thread.createdBy?.firstName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="author-details">
                    <p className="author-name">
                      {thread.createdBy?.firstName} {thread.createdBy?.lastName}
                    </p>
                    <p className="thread-meta">
                      {new Date(thread.createdAt).toLocaleDateString()} •{' '}
                      <span className="category-badge">{thread.category}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Thread Content */}
              <div className="thread-content">
                <Link to={`/forum/thread/${thread._id}`} className="thread-title-link">
                  <h2 className="thread-title">{thread.title}</h2>
                </Link>
                <p className="thread-description">{thread.description}</p>

                {/* Image Gallery Preview */}
                {thread.images && thread.images.length > 0 && (
                  <div className="thread-images-preview">
                    {thread.images.slice(0, 3).map((image, index) => (
                      <Link
                        key={index}
                        to={`/forum/thread/${thread._id}`}
                        className="image-thumbnail"
                      >
                        <img src={image.url} alt={`Image ${index + 1}`} />
                      </Link>
                    ))}
                    {thread.images.length > 3 && (
                      <div className="image-more">+{thread.images.length - 3}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Thread Stats & Actions */}
              <div className="thread-footer">
                <div className="thread-stats">
                  <span className="stat">👍 {thread.likesCount} Likes</span>
                  <span className="stat">💬 {thread.repliesCount} Replies</span>
                  <span className="stat">👁️ {thread.views} Views</span>
                </div>

                <div className="thread-actions">
                  <button
                    className="action-btn like-btn"
                    onClick={() => handleLikeThread(thread._id)}
                  >
                    👍 Like
                  </button>
                  <Link
                    to={`/forum/thread/${thread._id}`}
                    className="action-btn reply-btn"
                  >
                    💬 Reply
                  </Link>
                  <button className="action-btn save-btn">🔖 Save</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="pagination-btn"
          >
            ← Previous
          </button>
          <span className="pagination-info">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="pagination-btn"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
