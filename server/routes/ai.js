const router = require('express').Router();
const { protect } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { generateCaptions } = require('../services/captions');

router.post(
  '/caption',
  protect,
  asyncHandler(async (req, res) => {
    const { topic, tone, platform, count } = req.body;
    if (!topic || !topic.trim()) return res.status(400).json({ message: 'Tell us what the post is about first' });
    res.json(await generateCaptions({ topic: topic.trim().slice(0, 200), tone, platform, count }));
  })
);

module.exports = router;
