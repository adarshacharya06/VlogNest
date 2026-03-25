const mongoose = require('mongoose');

const budgetItemSchema = new mongoose.Schema({
  category: { type: String, required: true },
  label: { type: String, required: true },
  amount: { type: Number, required: true },
  notes: { type: String }
});

const budgetPostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  location: { type: String, required: true },
  totalBudget: { type: Number, required: true },
  currency: { type: String, default: 'USD', enum: ['USD', 'EUR', 'INR', 'GBP'] },
  duration: { type: String, required: true },
  travelType: { type: String, enum: ['solo', 'couple', 'family', 'group'], required: true },
  items: [budgetItemSchema],
  tips: { type: String },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }]
}, { timestamps: true });

budgetPostSchema.virtual('likeCount').get(function () { return this.likes.length; });
budgetPostSchema.virtual('commentCount').get(function () { return this.comments.length; });

module.exports = mongoose.model('BudgetPost', budgetPostSchema);
