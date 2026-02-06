const asyncHandler = require('express-async-handler');
const Post = require('../models/Post');
const User = require('../models/User');

// @desc    Get all posts
// @route   GET /api/posts
// @access  Private
const getPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({})
    .populate('user', 'name avatar')
    .populate('comments.user', 'name avatar')
    .sort({ createdAt: -1 });

  res.status(200).json(posts);
});

// @desc    Get user posts
// @route   GET /api/posts/user/:userId
// @access  Private
const getUserPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ user: req.params.userId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  res.status(200).json(posts);
});

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
const createPost = asyncHandler(async (req, res) => {
  const { content, image } = req.body;

  if (!content) {
    res.status(400);
    throw new Error('Please add content');
  }

  const post = await Post.create({
    user: req.user.id,
    content,
    image,
  });

  const populatedPost = await Post.findById(post._id)
    .populate('user', 'name avatar');

  res.status(201).json(populatedPost);
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  }).populate('user', 'name avatar');

  res.status(200).json(updatedPost);
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized');
  }

  await Post.findByIdAndDelete(req.params.id);

  res.status(200).json({ id: req.params.id });
});

// @desc    Like/Unlike a post
// @route   PUT /api/posts/:id/like
// @access  Private
const likePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isLiked = post.likes.includes(req.user.id);

  if (isLiked) {
    post.likes = post.likes.filter(id => id.toString() !== req.user.id);
  } else {
    post.likes.push(req.user.id);
  }

  await post.save();

  const updatedPost = await Post.findById(req.params.id)
    .populate('user', 'name avatar')
    .populate('comments.user', 'name avatar');

  res.status(200).json(updatedPost);
});

// @desc    Save/Unsave a post
// @route   PUT /api/posts/:id/save
// @access  Private
const savePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  const user = await User.findById(req.user.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isSaved = user.savedPosts.includes(req.params.id);

  if (isSaved) {
    user.savedPosts = user.savedPosts.filter(id => id.toString() !== req.params.id);
  } else {
    user.savedPosts.push(req.params.id);
  }

  await user.save();

  res.status(200).json({ saved: !isSaved });
});

// @desc    Share a post
// @route   PUT /api/posts/:id/share
// @access  Private
const sharePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  post.shares += 1;
  await post.save();

  res.status(200).json({ shares: post.shares });
});

// @desc    Add comment to post
// @route   POST /api/posts/:id/comment
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Please add comment text');
  }

  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  post.comments.push({
    user: req.user.id,
    text,
  });

  await post.save();

  const updatedPost = await Post.findById(req.params.id)
    .populate('user', 'name avatar')
    .populate('comments.user', 'name avatar');

  res.status(200).json(updatedPost);
});

module.exports = {
  getPosts,
  getUserPosts,
  createPost,
  updatePost,
  deletePost,
  likePost,
  savePost,
  sharePost,
  addComment,
};
