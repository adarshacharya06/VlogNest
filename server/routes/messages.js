const express = require('express');
const router = express.Router();
const { sendMessage, getConversation, getInbox } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/inbox', protect, getInbox);
router.get('/:userId', protect, getConversation);
router.post('/:userId', protect, sendMessage);

module.exports = router;

