const express = require('express');
const router = express.Router();
const { createPost, getFeed, getPost, likePost, savePost, deletePost, getReels, getExplorePosts } = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { uploadMedia } = require('../config/cloudinary');

router.post('/', protect, uploadMedia.array('media', 10), createPost);
router.get('/feed', protect, getFeed);
router.get('/reels', protect, getReels);
router.get('/explore', protect, getExplorePosts);
router.get('/:id', protect, getPost);
router.put('/:id/like', protect, (req, res, next) => {
  req.io = req.app.get('io');
  next();
}, likePost);
router.put('/:id/save', protect, (req, res, next) => {
  req.io = req.app.get('io');
  next();
}, savePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
