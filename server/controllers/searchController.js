const User = require('../models/User');
const Post = require('../models/Post');

exports.search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ users: [], posts: [] });

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
      ],
    }).select('username fullName avatar isVerified followers').limit(10);

    const posts = await Post.find({
      $or: [
        { caption: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } },
      ],
      isArchived: false,
    }).populate('author', 'username avatar').limit(12);

    res.json({ users, posts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
