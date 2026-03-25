const mongoose = require('mongoose');

const collabPostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['travel_buddy', 'brand_deal', 'collab_video', 'shoutout'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String },
  requirements: { type: String },
  compensation: { type: String },
  isOpen: { type: Boolean, default: true },
  applicants: [{ 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: String,
    appliedAt: { type: Date, default: Date.now }
  }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }]
}, { timestamps: true });

collabPostSchema.virtual('likeCount').get(function () { return this.likes.length; });
collabPostSchema.virtual('commentCount').get(function () { return this.comments.length; });

module.exports = mongoose.model('CollabPost', collabPostSchema);
