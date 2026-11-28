require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Post = require('./models/Post');
const { simulateMetrics } = require('./services/publisher');

const CAPTIONS = [
  'Behind the scenes of our latest product drop 🎬 #BTS',
  'Three habits that make our team faster every week. Thread below.',
  'Monday motivation: ship the small thing today. #Growth',
  'New blog post is live. Link in bio! ✨',
  'Customer spotlight: how Priya doubled her reach in a month.',
  'Quick poll: which format do you prefer, video or carousel?',
  'We just hit a big milestone, and it is thanks to you. 🙌',
  'Tips for planning a month of content in one afternoon.',
  'Our community meetup recap is here. Thank you for coming!',
  'Friday feature: the tool that saves us five hours a week.',
];
const P = ['twitter', 'facebook', 'instagram', 'linkedin'];
const pick = () => {
  const n = 1 + Math.floor(Math.random() * 3);
  return [...P].sort(() => Math.random() - 0.5).slice(0, n);
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/socialpilot');
  await User.deleteOne({ email: 'demo@socialpilot.app' });
  const user = await User.create({ name: 'Demo User', email: 'demo@socialpilot.app', password: 'Demo@1234', plan: 'pro' });
  await Post.deleteMany({ user: user._id });

  const docs = [];
  const now = Date.now();
  for (let d = 59; d >= 1; d--) {
    const count = Math.random() > 0.35 ? 1 + Math.floor(Math.random() * 2) : 0;
    for (let i = 0; i < count; i++) {
      const when = new Date(now - d * 86400000);
      when.setHours([9, 12, 18, 20][Math.floor(Math.random() * 4)], Math.floor(Math.random() * 60), 0, 0);
      const platforms = pick();
      docs.push({
        user: user._id,
        content: CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)],
        platforms,
        status: 'published',
        scheduledAt: when,
        publishedAt: when,
        metrics: platforms.map(simulateMetrics),
      });
    }
  }
  for (let d = 0; d < 12; d++) {
    const when = new Date(now + (d + 0.5) * 86400000);
    when.setHours([9, 11, 15, 19][d % 4], 0, 0, 0);
    docs.push({
      user: user._id,
      content: CAPTIONS[d % CAPTIONS.length],
      platforms: pick(),
      status: 'scheduled',
      scheduledAt: when,
    });
  }
  docs.push({ user: user._id, content: 'Draft: announcement for the autumn campaign 🍂', platforms: ['instagram'], status: 'draft' });
  docs.push({ user: user._id, content: 'Draft: hiring post for the design team', platforms: ['linkedin'], status: 'draft' });

  await Post.insertMany(docs);
  console.log(`Seeded ${docs.length} posts.\nLogin: demo@socialpilot.app / Demo@1234`);
  await mongoose.disconnect();
})();
