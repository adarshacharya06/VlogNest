const User = require('../models/User');
const Notification = require('../models/Notification');

exports.toggleFollow = async (req, res) => {
  try {
    const targetId = req.params.userId;
    if (targetId === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot follow yourself' });

    const me = await User.findById(req.user._id);
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const isFollowing = me.following.includes(targetId);
    if (isFollowing) {
      me.following.pull(targetId);
      target.followers.pull(req.user._id);
    } else {
      me.following.push(targetId);
      target.followers.push(req.user._id);
      await Notification.create({
        recipient: targetId,
        sender: req.user._id,
        type: 'follow',
      });
    }

    await me.save();
    await target.save();
    res.json({ following: !isFollowing, followerCount: target.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
