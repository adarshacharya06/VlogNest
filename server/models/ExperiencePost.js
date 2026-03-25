const mongoose = require('mongoose');

const experiencePostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String },
  description: { type: String },
  photos: [{
    url: String,
    type: { type: String, enum: ['image', 'video'] }
  }],
  location: { type: String },
  country: { type: String },
  duration: { type: String },
  travelType: { type: String },
  tags: [{ type: String }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  views: { type: Number, default: 0 }
}, { timestamps: true });

experiencePostSchema.virtual('likeCount').get(function () { return this.likes.length; });
experiencePostSchema.virtual('commentCount').get(function () { return this.comments.length; });

module.exports = mongoose.model('ExperiencePost', experiencePostSchema);
