const mongoose = require('mongoose');

const PLATFORMS = ['twitter', 'facebook', 'instagram', 'linkedin'];

const metricSchema = new mongoose.Schema(
  {
    platform: { type: String, enum: PLATFORMS },
    impressions: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    platforms: { type: [{ type: String, enum: PLATFORMS }], default: [] },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'publishing', 'published', 'failed'],
      default: 'draft',
    },
    scheduledAt: { type: Date },
    publishedAt: { type: Date },
    error: { type: String },
    metrics: { type: [metricSchema], default: [] },
  },
  { timestamps: true }
);

postSchema.index({ user: 1, scheduledAt: 1 });
postSchema.index({ status: 1, scheduledAt: 1 });

module.exports = mongoose.model('Post', postSchema);
module.exports.PLATFORMS = PLATFORMS;
