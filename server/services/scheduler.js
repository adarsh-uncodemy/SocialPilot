const cron = require('node-cron');
const Post = require('../models/Post');
const { publishPost } = require('./publisher');

async function runOnce() {
  // Claim due posts one by one so two server instances never publish the same post twice.
  for (let i = 0; i < 50; i++) {
    const post = await Post.findOneAndUpdate(
      { status: 'scheduled', scheduledAt: { $lte: new Date() } },
      { status: 'publishing' },
      { sort: { scheduledAt: 1 }, new: true }
    );
    if (!post) break;
    await publishPost(post);
    console.log(`[scheduler] ${post.status}: ${post._id} -> ${post.platforms.join(', ')}`);
  }
}

exports.startScheduler = () => {
  cron.schedule('* * * * *', () => runOnce().catch((e) => console.error('[scheduler]', e)));
  runOnce().catch(() => {});
  console.log('[scheduler] checking for due posts every minute');
};
