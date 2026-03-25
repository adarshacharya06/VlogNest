const express = require('express');
const router = express.Router();
// Videos are handled as Posts with isReel: true
// This route is a placeholder for future video-specific features
router.get('/', (req, res) => res.json({ message: 'Use /api/posts/reels for video content' }));
module.exports = router;
