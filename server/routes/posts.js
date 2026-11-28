const router = require('express').Router();
const Post = require('../models/Post');
const { PLATFORMS } = require('../models/Post');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { publishPost } = require('../services/publisher');

router.use(protect);

// Validates and normalises the editable fields of a post.
function clean(body) {
  const content = (body.content || '').trim();
  if (!content) return { error: 'Write something to post first' };
  const platforms = [...new Set((body.platforms || []).filter((p) => PLATFORMS.includes(p)))];
  const status = body.status === 'scheduled' ? 'scheduled' : 'draft';
  const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : undefined;
  if (scheduledAt && isNaN(scheduledAt)) return { error: 'That date is not valid' };
  if (status === 'scheduled') {
    if (!platforms.length) return { error: 'Choose at least one platform' };
    if (!scheduledAt) return { error: 'Pick a date and time to schedule this post' };
    if (scheduledAt.getTime() < Date.now() - 60 * 1000) return { error: 'Choose a time in the future' };
  }
  return { data: { content, platforms, status, scheduledAt } };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { from, to, status } = req.query;
    const q = { user: req.user._id };
    if (status) q.status = status;
    if (from || to) {
      q.scheduledAt = {};
      if (from) q.scheduledAt.$gte = new Date(from);
      if (to) q.scheduledAt.$lte = new Date(to);
    }
    res.json(await Post.find(q).sort({ scheduledAt: -1, createdAt: -1 }).limit(500));
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { error, data } = clean(req.body);
    if (error) return res.status(400).json({ message: error });
    res.status(201).json(await Post.create({ ...data, user: req.user._id }));
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (['published', 'publishing'].includes(post.status)) {
      return res.status(400).json({ message: 'Published posts can no longer be edited' });
    }
    const { error, data } = clean(req.body);
    if (error) return res.status(400).json({ message: error });
    Object.assign(post, data, { error: undefined });
    await post.save();
    res.json(post);
  })
);

router.post(
  '/:id/publish',
  asyncHandler(async (req, res) => {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.status === 'published') return res.status(400).json({ message: 'This post is already published' });
    if (!post.platforms.length) return res.status(400).json({ message: 'Choose at least one platform first' });
    res.json(await publishPost(post));
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ ok: true });
  })
);

module.exports = router;
