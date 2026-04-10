const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      default: 'Anonymous',
    },
    category: {
      type: String,
      trim: true,
      default: 'Other',
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/400x300?text=News',
    },
    published: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Article', articleSchema);
