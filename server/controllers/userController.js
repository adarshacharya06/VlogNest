const User = require('../models/User');
const Post = require('../models/Post');
const BudgetPost = require('../models/BudgetPost');
const ExperiencePost = require('../models/ExperiencePost');
const CollabPost = require('../models/CollabPost');
const { cloudinary } = require('../config/cloudinary');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -refreshToken -email');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [posts, budgetPosts, experiencePosts, collabPosts] = await Promise.all([
      Post.find({ author: user._id }).sort('-createdAt').lean(),
      BudgetPost.find({ author: user._id }).sort('-createdAt').lean(),
      ExperiencePost.find({ author: user._id }).sort('-createdAt').lean(),
      CollabPost.find({ author: user._id }).sort('-createdAt').lean()
    ]);

    const allPosts = [
      ...posts.map(p => ({ ...p, type: 'post' })),
      ...budgetPosts.map(p => ({ ...p, type: 'budget' })),
      ...experiencePosts.map(p => ({ ...p, type: 'experience' })),
      ...collabPosts.map(p => ({ ...p, type: 'collab' }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const reels = allPosts.filter(p => p.isReel || p.media?.some(m => m.type === 'video'));

    res.json({ 
      user, 
      posts: allPosts, 
      reels,
      postCount: allPosts.length 
    });
  } catch (err) {
    console.log('Profile error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = {
      fullName: req.body.fullName,
      bio: req.body.bio,
      website: req.body.website,
      niche: req.body.niche,
      youtubeUrl: req.body.youtubeUrl,
      instagramUrl: req.body.instagramUrl,
subscriberCount: req.body.subscriberCount && !isNaN(Number(req.body.subscriberCount)) ? Number(req.body.subscriberCount) : undefined,
      countries: req.body.countries ? req.body.countries.split(',') : [],
      gear: req.body.gear ? req.body.gear.split(',') : [],
      isPrivate: req.body.isPrivate === 'true',
      isCreator: req.body.isCreator === 'true',
      creatorBadge: req.body.creatorBadge
    };

    if (req.file) {
      updates.avatar = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
      .select('-password -refreshToken');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSuggestedUsers = async (req, res) => {
  try {
    const me = await User.findById(req.user._id);
    const users = await User.find({
      _id: { $ne: req.user._id, $nin: me.following },
    }).select('username fullName avatar isVerified followers').limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'username fullName avatar isVerified');
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('following', 'username fullName avatar isVerified');
    res.json(user.following);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSavedPosts = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate({
        path: 'savedPosts',
        match: { isArchived: false },
        populate: {
          path: 'author',
          select: 'username fullName avatar'
        },
        options: { sort: { '_id': -1 } }
      })
      .select('savedPosts');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    res.json({ posts: user.savedPosts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
