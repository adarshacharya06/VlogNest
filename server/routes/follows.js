const express = require('express');
const router = express.Router();
const { toggleFollow } = require('../controllers/followController');
const { protect } = require('../middleware/auth');

router.put('/:userId', protect, toggleFollow);

module.exports = router;
