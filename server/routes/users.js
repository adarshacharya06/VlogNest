const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getSuggestedUsers, getFollowers, getFollowing, getSavedPosts } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadMedia } = require('../config/cloudinary');

router.get('/suggestions', protect, getSuggestedUsers);
router.get('/:username', getProfile);
router.put('/me/update', protect, uploadMedia.single('avatar'), updateProfile);
router.get('/:username/followers', protect, getFollowers);
router.get('/:username/following', protect, getFollowing);
router.get('/:username/saved', protect, getSavedPosts);

module.exports = router;
