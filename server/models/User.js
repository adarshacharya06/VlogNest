const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  fullName: { type: String, required: true },
  bio: { type: String, default: '', maxlength: 150 },
  avatar: { type: String, default: '' },
  coverPhoto: { type: String, default: '' },
  website: { type: String, default: '' },
  niche: { type: String, default: '' },
  youtubeUrl: { type: String, default: '' },
  instagramUrl: { type: String, default: '' },
  subscriberCount: { type: Number, default: 0 },
  countries: [{ type: String }],
  gear: [{ type: String }],
  isCreator: { type: Boolean, default: false },
  creatorBadge: { type: String, default: '' },
  isPrivate: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  savedBudgetPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BudgetPost' }],
  savedExperiencePosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ExperiencePost' }],
  savedCollabPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CollabPost' }],
  role: { type: String, enum: ['user', 'creator', 'admin'], default: 'user' },
  refreshToken: { type: String },
}, { timestamps: true });

userSchema.virtual('followerCount').get(function () { return this.followers.length; });
userSchema.virtual('followingCount').get(function () { return this.following.length; });

module.exports = mongoose.model('User', userSchema);
