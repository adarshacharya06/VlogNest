// routes/comments.js
const express = require('express');
const router = express.Router();
const { addComment, getComments, likeComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router.post('/:postId', protect, addComment);
router.get('/:postId', protect, getComments);
router.put('/:id/like', protect, likeComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
