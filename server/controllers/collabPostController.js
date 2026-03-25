const CollabPost = require('../models/CollabPost');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Comment = require('../models/Comment');

exports.createCollabPost = async (req, res) => {
  try {
    const { type, title, description, location, requirements, compensation, isOpen } = req.body;
    const post = await CollabPost.create({
      author: req.user._id,
      type,
      title,
      description,
      location,
      requirements,
      compensation,
      isOpen: isOpen === 'true'
    });
    await post.populate('author', 'username fullName avatar');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCollabPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const { type } = req.query;
    const query = type ? { type } : {};
    const posts = await CollabPost.find(query)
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

exports.getCollabPost = async (req, res) => {
  try {
    const post = await CollabPost.findById(req.params.id)
      .populate('author', 'username fullName avatar')
      .populate({ 
        path: 'applicants.user', 
        select: 'username avatar fullName' 
      })
      .populate({ path: 'comments', populate: { path: 'author', select: 'username avatar' } });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.applyCollab = async (req, res) => {
  try {
    const { message } = req.body;
    const post = await CollabPost.findById(req.params.id);
    if (!post || !post.isOpen) return res.status(400).json({ message: 'Cannot apply' });
    if (post.applicants.some(app => app.user.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Already applied' });
    }
    post.applicants.push({ user: req.user._id, message });
    await post.save();
    // Notify author
    await Notification.create({
      recipient: post.author,
      sender: req.user._id,
      type: 'collab_apply',
      collabPost: post._id,
      message
    });
    res.json({ message: 'Applied successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likeCollabPost = async (req, res) => {
  try {
    const post = await CollabPost.findById(req.params.id);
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

exports.deleteCollabPost = async (req, res) => {
  try {
    const post = await CollabPost.findById(req.params.id);
    if (!post || post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await post.deleteOne();
    res.json({ message: 'Collab post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = await Comment.create({ post: req.params.id, author: req.user._id, text });
    await comment.populate('author', 'username avatar');
    const post = await CollabPost.findById(req.params.id).populate('comments');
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
