const ForumThread = require('../models/ForumThread');
const ForumPost = require('../models/ForumPost');
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;

// Content moderation helpers
const BLACK_PEPPER_KEYWORDS = [
  'black pepper', 'pepper', 'piper nigrum', 'disease', 'leaf', 'crop', 'farming',
  'plant', 'cultivation', 'harvest', 'yield', 'pest', 'fungus', 'bacterial',
  'viral', 'infection', 'treatment', 'prevention', 'fertilizer', 'soil',
  'climate', 'weather', 'irrigation', 'pruning', 'variety', 'cultivar'
];

const BAD_WORDS = [
  'damn', 'hell', 'shit', 'fuck', 'asshole', 'bitch', 'bastard', 'crap',
  'piss', 'dick', 'cock', 'pussy', 'tits', 'boobs', 'ass', 'slut', 'whore'
];

const isRelatedToBlackPepper = (content) => {
  const lowerContent = content.toLowerCase();
  return BLACK_PEPPER_KEYWORDS.some(keyword => lowerContent.includes(keyword));
};

const containsBadWords = (content) => {
  const lowerContent = content.toLowerCase();
  return BAD_WORDS.some(word => lowerContent.includes(word));
};

// ============ FORUM THREADS ============

// Create new thread (or save as draft)
exports.createThread = async (req, res) => {
  try {
    const { title, description, category, status = 'published', images = [] } = req.body;
    
    // Handle both authenticated and unauthenticated requests
    // For now, use a default userId or require one in the request body
    let userId = req.user?._id;
    
    if (!userId && req.body.userId) {
      userId = req.body.userId;
    }
    
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    // Content moderation for threads
    const combinedContent = `${title} ${description}`;
    if (!isRelatedToBlackPepper(combinedContent)) {
      return res.status(400).json({
        success: false,
        message: 'Posts must be related to black pepper farming, diseases, or cultivation. Please ensure your content includes relevant keywords.'
      });
    }

    if (containsBadWords(combinedContent)) {
      return res.status(400).json({
        success: false,
        message: 'Your post contains inappropriate language. Please revise and try again.'
      });
    }

    const newThread = await ForumThread.create({
      title,
      description,
      category,
      status,
      images,
      createdBy: userId
    });

    const populatedThread = await newThread.populate('createdBy', 'firstName lastName email avatar');

    res.status(201).json({
      success: true,
      message: status === 'draft' ? 'Draft saved successfully' : 'Thread posted successfully',
      data: populatedThread
    });
  } catch (error) {
    console.error('❌ Error creating thread:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all threads (published only, or with drafts for owner)
exports.getAllThreads = async (req, res) => {
  try {
    const { category, page = 1, limit = 10, search } = req.query;
    const userId = req.user?._id;

    let query = { status: 'published' };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;

    const threads = await ForumThread.find(query)
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ForumThread.countDocuments(query);

    res.status(200).json({
      success: true,
      data: threads,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: parseInt(page)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user's draft threads
exports.getDraftThreads = async (req, res) => {
  try {
    const userId = req.user._id;
    const drafts = await ForumThread.find({ createdBy: userId, status: 'draft' })
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: drafts,
      count: drafts.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single thread with all posts
exports.getThreadById = async (req, res) => {
  try {
    const { threadId } = req.params;

    const thread = await ForumThread.findById(threadId)
      .populate('createdBy', 'firstName lastName email avatar');

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    const posts = await ForumPost.find({ threadId, status: 'published' })
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: {
        thread,
        posts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update thread (edit own)
exports.updateThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    const { title, description, category, status, images } = req.body;
    const userId = req.user._id;

    const thread = await ForumThread.findById(threadId);

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    if (thread.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this thread' });
    }

    // Content moderation for thread updates
    const combinedContent = `${title || thread.title} ${description || thread.description}`;
    if (!isRelatedToBlackPepper(combinedContent)) {
      return res.status(400).json({
        success: false,
        message: 'Posts must be related to black pepper farming, diseases, or cultivation. Please ensure your content includes relevant keywords.'
      });
    }

    if (containsBadWords(combinedContent)) {
      return res.status(400).json({
        success: false,
        message: 'Your post contains inappropriate language. Please revise and try again.'
      });
    }

    thread.title = title || thread.title;
    thread.description = description || thread.description;
    thread.category = category || thread.category;
    thread.status = status || thread.status;
    if (images) thread.images = images;

    await thread.save();

    const populatedThread = await thread.populate('createdBy', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Thread updated successfully',
      data: populatedThread
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete thread (own only)
exports.deleteThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    const userId = req.user._id;

    const thread = await ForumThread.findById(threadId);

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    if (thread.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this thread' });
    }

    // Delete all posts in thread
    await ForumPost.deleteMany({ threadId });

    await ForumThread.findByIdAndDelete(threadId);

    res.status(200).json({ success: true, message: 'Thread deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Like/Unlike thread
exports.toggleLikeThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    const userId = req.user._id;

    const thread = await ForumThread.findById(threadId);

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    const likeIndex = thread.likes.indexOf(userId);

    if (likeIndex > -1) {
      thread.likes.splice(likeIndex, 1);
      thread.likesCount -= 1;
    } else {
      thread.likes.push(userId);
      thread.likesCount += 1;
    }

    await thread.save();

    res.status(200).json({
      success: true,
      message: likeIndex > -1 ? 'Like removed' : 'Thread liked',
      data: {
        likesCount: thread.likesCount,
        isLiked: likeIndex === -1
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Increment view count
exports.incrementViewCount = async (req, res) => {
  try {
    const { threadId } = req.params;

    const thread = await ForumThread.findByIdAndUpdate(
      threadId,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    res.status(200).json({
      success: true,
      message: 'View count incremented',
      data: {
        views: thread.views
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============ FORUM POSTS/COMMENTS ============

// Create post/reply on thread
exports.createPost = async (req, res) => {
  try {
    const { threadId } = req.params;
    const { content, status = 'published', images = [] } = req.body;
    const userId = req.user._id;

    const thread = await ForumThread.findById(threadId);

    if (!thread) {
      return res.status(404).json({ success: false, message: 'Thread not found' });
    }

    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    // Content moderation for posts
    if (!isRelatedToBlackPepper(content)) {
      return res.status(400).json({
        success: false,
        message: 'Replies must be related to black pepper farming, diseases, or cultivation. Please ensure your content includes relevant keywords.'
      });
    }

    if (containsBadWords(content)) {
      return res.status(400).json({
        success: false,
        message: 'Your reply contains inappropriate language. Please revise and try again.'
      });
    }

    const newPost = await ForumPost.create({
      threadId,
      content,
      status,
      images,
      createdBy: userId
    });

    // Update thread's last activity and reply count if published
    if (status === 'published') {
      thread.lastActivity = new Date();
      thread.repliesCount += 1;
      await thread.save();
    }

    const populatedPost = await newPost.populate('createdBy', 'firstName lastName email avatar');

    res.status(201).json({
      success: true,
      message: status === 'draft' ? 'Reply saved as draft' : 'Reply posted successfully',
      data: populatedPost
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, status, images } = req.body;
    const userId = req.user._id;

    const post = await ForumPost.findById(postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this post' });
    }

    // Content moderation for post updates
    if (content && !isRelatedToBlackPepper(content)) {
      return res.status(400).json({
        success: false,
        message: 'Replies must be related to black pepper farming, diseases, or cultivation. Please ensure your content includes relevant keywords.'
      });
    }

    if (content && containsBadWords(content)) {
      return res.status(400).json({
        success: false,
        message: 'Your reply contains inappropriate language. Please revise and try again.'
      });
    }

    post.content = content || post.content;
    post.status = status || post.status;
    if (images) post.images = images;
    post.isEdited = true;
    post.editedAt = new Date();

    await post.save();

    const populatedPost = await post.populate('createdBy', 'firstName lastName email avatar');

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: populatedPost
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await ForumPost.findById(postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    const threadId = post.threadId;

    await ForumPost.findByIdAndDelete(postId);

    // Update thread reply count
    const thread = await ForumThread.findById(threadId);
    if (thread && post.status === 'published') {
      thread.repliesCount -= 1;
      await thread.save();
    }

    res.status(200).json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Like/Unlike post
exports.toggleLikePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await ForumPost.findById(postId);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
      post.likesCount -= 1;
    } else {
      post.likes.push(userId);
      post.likesCount += 1;
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: likeIndex > -1 ? 'Like removed' : 'Post liked',
      data: {
        likesCount: post.likesCount,
        isLiked: likeIndex === -1
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user's draft posts
exports.getDraftPosts = async (req, res) => {
  try {
    const userId = req.user._id;
    const drafts = await ForumPost.find({ createdBy: userId, status: 'draft' })
      .populate('threadId', 'title')
      .populate('createdBy', 'firstName lastName email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: drafts,
      count: drafts.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
