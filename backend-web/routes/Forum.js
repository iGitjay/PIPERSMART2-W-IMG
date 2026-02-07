const express = require('express');
const router = express.Router();
const { isAuthenticatedUser } = require('../middlewares/auth');
const {
  // Threads
  createThread,
  getAllThreads,
  getDraftThreads,
  getThreadById,
  updateThread,
  deleteThread,
  toggleLikeThread,
  incrementViewCount,
  // Posts
  createPost,
  updatePost,
  deletePost,
  toggleLikePost,
  getDraftPosts
} = require('../controllers/Forum');

// ============ FORUM THREADS ROUTES ============

// Get all published threads (with filters & search)
router.get('/threads', getAllThreads);

// Create new thread
router.post('/threads', createThread);

// Get user's draft threads
router.get('/threads/drafts/my-drafts', isAuthenticatedUser, getDraftThreads);

// Get single thread with posts
router.get('/threads/:threadId', getThreadById);

// Update thread
router.put('/threads/:threadId', isAuthenticatedUser, updateThread);

// Delete thread
router.delete('/threads/:threadId', isAuthenticatedUser, deleteThread);

// Like/Unlike thread
router.post('/threads/:threadId/like', isAuthenticatedUser, toggleLikeThread);

// Increment view count
router.post('/threads/:threadId/view', isAuthenticatedUser, incrementViewCount);

// ============ FORUM POSTS ROUTES ============

// Create post/reply on thread
router.post('/threads/:threadId/posts', isAuthenticatedUser, createPost);

// Update post
router.put('/posts/:postId', isAuthenticatedUser, updatePost);

// Delete post
router.delete('/posts/:postId', isAuthenticatedUser, deletePost);

// Like/Unlike post
router.post('/posts/:postId/like', isAuthenticatedUser, toggleLikePost);

// Get user's draft posts
router.get('/posts/drafts/my-drafts', getDraftPosts);

module.exports = router;
