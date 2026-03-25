const express = require('express');
const router = express.Router();
const { createStory, getStories, viewStory, deleteStory } = require('../controllers/storyController');
const { protect } = require('../middleware/auth');
const { uploadMedia } = require('../config/cloudinary');

router.post('/', protect, uploadMedia.single('media'), createStory);
router.get('/', protect, getStories);
// router.put('/:id/view', protect, viewStory);
// router.delete('/:id', protect, deleteStory);

module.exports = router;

