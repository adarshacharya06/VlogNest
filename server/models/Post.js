const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  postType: { type: String, enum: ['media', 'reel', 'budget', 'experience', 'collab', 'vlog'], default: 'media' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caption: { type: String, default: '', maxlength: 2200 },
  platform: { type: String, enum: ['upload', 'youtube', 'instagram', 'tiktok'], default: 'upload' },
  youtubeUrl: { type: String },
  media: [{
    url: { type: String, required: true },
    type: { type: String, enum: ['image', 'video'], required: true },
    thumbnail: { type: String },
    publicId: { type: String },
  }],
  // Budget
  budget: {
    totalBudget: Number,
    currency: { type: String, enum: ['USD', 'EUR', 'INR', 'GBP'], default: 'USD' },
    items: [{
      category: String,
      label: String,
      amount: Number
    }],
    travelType: String
  },
  // Experience
  experience: {
    location: String,
    country: String,
    duration: String,
    description: String
  },
  tags: [{ type: String }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  views: { type: Number, default: 0 },
  isReel: { type: Boolean, default: false },
  location: { type: String, default: '' },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

postSchema.virtual('likeCount').get(function () { return this.likes.length; });
postSchema.virtual('commentCount').get(function () { return this.comments.length; });

module.exports = mongoose.model('Post', postSchema);
