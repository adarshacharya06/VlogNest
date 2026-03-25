const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateVlogCaption, generateHashtags } = require('../controllers/aiController');

router.post('/generate', protect, generateVlogCaption);
router.post('/hashtags', protect, generateHashtags);

module.exports = router;

