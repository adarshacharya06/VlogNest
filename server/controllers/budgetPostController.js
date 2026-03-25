const BudgetPost = require('../models/BudgetPost');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Comment = require('../models/Comment');

exports.createBudgetPost = async (req, res) => {
  try {
    const { title, location, totalBudget, currency, duration, travelType, items, tips } = req.body;
    const post = await BudgetPost.create({
      author: req.user._id,
      title,
      location,
      totalBudget: parseFloat(totalBudget),
      currency,
      duration,
      travelType,
      items: Array.isArray(items) ? items : JSON.parse(items || '[]'),
      tips
    });
    await post.populate('author', 'username fullName avatar isVerified');
    res.status(201).json(post);
  } catch (err) {
    console.log('Budget post error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getBudgetPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const budgetPosts = await BudgetPost.find()
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'username fullName avatar')
      .populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    res.json(budgetPosts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBudgetPost = async (req, res) => {
  try {
    const post = await BudgetPost.findById(req.params.id)
      .populate('author', 'username fullName avatar')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username avatar' } });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likeBudgetPost = async (req, res) => {
  try {
    const post = await BudgetPost.findById(req.params.id);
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

exports.deleteBudgetPost = async (req, res) => {
  try {
    const post = await BudgetPost.findById(req.params.id);
    if (!post || post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await post.deleteOne();
    res.json({ message: 'Budget post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = await Comment.create({ post: req.params.id, author: req.user._id, text });
    await comment.populate('author', 'username avatar');
    const budgetPost = await BudgetPost.findById(req.params.id);
    budgetPost.comments.push(comment._id);
    await budgetPost.save();
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment || comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await BudgetPost.findByIdAndUpdate(comment.post, { $pull: { comments: req.params.commentId } });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
