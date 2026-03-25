const Message = require('../models/Message');
const User = require('../models/User');

exports.sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    // Create message - skip privacy check for demo
    const message = new Message({
      sender: req.user.id,
      receiver: req.params.userId,
      text: text.trim()
    });

    await message.save();
    await message.populate('sender receiver', 'username fullName avatar');
    
    console.log('Message sent:', message._id);
    res.status(201).json(message);
  } catch (error) {
    console.error('Send message ERROR:', error);
    res.status(500).json({ message: 'Failed to send' });
  }
};

// ... rest of controllers unchanged (getInbox/getConversation working)
exports.getConversation = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user.id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user.id }
      ]
    })
    .populate('sender receiver', 'username fullName avatar')
    .sort({ createdAt: 1 })
    .lean();

    res.json(messages || []);
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ message: 'Failed to load conversation' });
  }
};

exports.getInbox = async (req, res) => {
  try {
    console.log('=== getInbox DEBUG ===');
    console.log('req.user:', req.user ? { id: req.user.id, username: req.user.username } : 'NO USER');
    
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const currentUserId = req.user.id;
    
    const peerMessages = await Message.find({
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId }
      ]
    })
    .populate('sender receiver', 'username fullName avatar')
    .sort({ createdAt: -1 })
    .limit(50);

    const conversations = [];
    const seenPeers = new Set();
    
    for (const msg of peerMessages) {
      const peer = msg.sender._id.toString() === currentUserId ? msg.receiver : msg.sender;
      const peerId = peer._id.toString();
      
      if (!seenPeers.has(peerId)) {
        seenPeers.add(peerId);
        conversations.push({
          peer,
          lastMessage: {
            _id: msg._id,
            text: msg.text,
            createdAt: msg.createdAt
          },
          unreadCount: msg.receiver._id.toString() === currentUserId && !msg.isRead ? 1 : 0
        });
      }
    }

    console.log(`✅ Returning ${conversations.length} conversations`);
    res.json(conversations);
  } catch (error) {
    console.error('=== getInbox CRASH ===');
    console.error('Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

