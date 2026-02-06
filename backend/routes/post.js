const express = require('express');
const router = express.Router();
const {
  getPosts,
  getUserPosts,
  createPost,
  updatePost,
  deletePost,
  likePost,
  savePost,
  sharePost,
  addComment,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getPosts).post(protect, createPost);
router.route('/:id').put(protect, updatePost).delete(protect, deletePost);
router.put('/:id/like', protect, likePost);
router.put('/:id/save', protect, savePost);
router.put('/:id/share', protect, sharePost);
router.post('/:id/comment', protect, addComment);
router.get('/user/:userId', protect, getUserPosts);

module.exports = router;
