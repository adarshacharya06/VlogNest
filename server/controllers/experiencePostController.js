const ExperiencePost = require('../models/ExperiencePost');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Comment = require('../models/Comment');

exports.createExperiencePost = async (req, res) => {
  try {
    const { title, description, location, country, duration, travelType, tags } = req.body || {};
    // if (!title) return res.status(400).json({ message: 'Title required' });
    const photos = (req.files || []).map(f => ({
      url: f.path,
      type: f.mimetype.startsWith('video') ? 'video' : 'image'
    }));
    const post = await ExperiencePost.create({
      author: req.user._id,
      title,
      description,
      photos,
      location,
      country,
      duration,
      travelType,
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });
    await post.populate('author', 'username fullName avatar');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getExperiencePosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const posts = await ExperiencePost.find()
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'username fullName avatar')
      .populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getExperiencePost = async (req, res) => {
  try {
    const post = await ExperiencePost.findById(req.params.id)
      .populate('author', 'username fullName avatar')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username avatar' } });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likeExperiencePost = async (req, res) => {
  try {
    const post = await ExperiencePost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();
    res.json({ liked: !liked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteExperiencePost = async (req, res) => {
  try {
    const post = await ExperiencePost.findById(req.params.id);
    if (!post || post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await post.deleteOne();
    res.json({ message: 'Experience post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = await Comment.create({ post: req.params.id, author: req.user._id, text });
    await comment.populate('author', 'username avatar');
    const post = await ExperiencePost.findById(req.params.id).populate('comments');
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment || (comment.author.toString() !== req.user._id.toString() && comment.post.author.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
