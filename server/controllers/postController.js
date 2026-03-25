const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.createPost = async (req, res) => {
  try {
    const { caption, tags, youtubeUrl, experienceLocation, experienceDescription, totalBudget, currency, budgetItems, travelType } = req.body;
    
    const media = req.files?.map(f => ({
      url: f.path,
      type: f.mimetype.startsWith('video') ? 'video' : 'image',
      publicId: f.filename,
    })) || [];

    const postData = {
      author: req.user._id,
      caption,
      youtubeUrl,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
    };

    if (media.length > 0) postData.media = media;
    if (youtubeUrl) postData.youtubeUrl = youtubeUrl;
    if (totalBudget) postData.budget = {
      totalBudget: parseFloat(totalBudget),
      currency,
      items: budgetItems ? JSON.parse(budgetItems) : [],
      travelType
    };
    if (experienceLocation || experienceDescription) postData.experience = {
      location: experienceLocation,
      description: experienceDescription
    };

    const post = await Post.create(postData);

    await post.populate('author', 'username fullName avatar isVerified');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const User = require('../models/User');
    const BudgetPost = require('../models/BudgetPost');
    const ExperiencePost = require('../models/ExperiencePost');
    const CollabPost = require('../models/CollabPost');
    
    const me = await User.findById(req.user._id);
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const type = req.query.type || 'all';

    const commonMatch = {
      author: { $in: [...me.following, req.user._id] },
      $or: [{ isArchived: false }, { isArchived: { $exists: false } }]
    };

    let posts = [];
    let budgetPosts = [];
    let experiencePosts = [];
    let collabPosts = [];

    if (type === 'all' || type === 'post') {
      posts = await Post.find({ ...commonMatch }).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('author', 'username fullName avatar isVerified').populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    }

    if (type === 'all' || type === 'budget') {
      budgetPosts = await BudgetPost.find(commonMatch).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('author', 'username fullName avatar isVerified').populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    }

    if (type === 'all' || type === 'experience') {
      experiencePosts = await ExperiencePost.find(commonMatch).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('author', 'username fullName avatar isVerified').populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    }

    if (type === 'all' || type === 'collab') {
      collabPosts = await CollabPost.find(commonMatch).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('author', 'username fullName avatar isVerified').populate({ path: 'comments', options: { limit: 2 }, populate: { path: 'author', select: 'username' } });
    }

    const feed = [...posts, ...budgetPosts, ...experiencePosts, ...collabPosts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(feed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username fullName avatar isVerified')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username avatar' } });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    post.views += 1;
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author');
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
      if (post.author._id.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.author._id,
          sender: req.user._id,
          type: 'like',
          post: post._id,
        });
        req.io.to(post.author._id.toString()).emit('notification', { type: 'like', post: post._id });
      }
    }
    await post.save();
    res.json({ liked: !liked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.savePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const saved = user.savedPosts.includes(req.params.id);
    if (saved) user.savedPosts.pull(req.params.id);
    else user.savedPosts.push(req.params.id);
    await user.save();
    res.json({ saved: !saved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getReels = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const reels = await Post.find({ isReel: true, isArchived: false })
      .sort('-createdAt')
      .skip((page - 1) * 5)
      .limit(5)
      .populate('author', 'username fullName avatar isVerified');
    res.json(reels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getExplorePosts = async (req, res) => {
  try {
    const posts = await Post.find({ isArchived: false, isReel: false })
      .sort('-likes -createdAt')
      .limit(30)
      .populate('author', 'username fullName avatar');
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
