const Story = require('../models/Story');
const { uploadMedia } = require('../config/cloudinary');
const User = require('../models/User');

exports.createStory = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Media required' });
    const story = new Story({
      author: req.user._id,
      mediaUrl: req.file.path,
      mediaType: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    await story.save();
    await story.populate('author', 'username fullName avatar');
    res.status(201).json(story);
  } catch (error) {
    console.error('Create story error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getStories = async (req, res) => {
  try {
    const stories = await Story.find({ 
      author: req.user._id,
      expiresAt: { $gt: new Date() } 
    })
    .populate('author', 'username fullName avatar')
    .populate('viewers', 'username')
    .sort('-createdAt')
    .limit(50);
    res.json(stories);
  } catch (error) {
    console.error('Get stories error:', error);
    res.status(500).json({ message: 'Failed to load stories' });
  }
};

exports.viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (!story.viewers.includes(req.user.id)) {
      story.viewers.push(req.user.id);
      await story.save();
    }
    await story.populate('author');
    res.json(story);
  } catch (error) {
    console.error('View story error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.id,
      author: req.user._id
    });
    if (!story) {
      return res.status(404).json({ message: 'Story not found or not authorized' });
    }
    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story deleted' });
  } catch (error) {
    console.error('Delete story error:', error);
    res.status(500).json({ message: error.message });
  }
};

