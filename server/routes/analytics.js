const router = require('express').Router();
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

router.use(protect);

const sumM = (p, k) => p.metrics.reduce((s, m) => s + (m[k] || 0), 0);
const eng = (p) => sumM(p, 'likes') + sumM(p, 'comments') + sumM(p, 'shares') + sumM(p, 'clicks');
const delta = (a, b) => (b ? +(((a - b) / b) * 100).toFixed(1) : null);

function totals(posts) {
  const impressions = posts.reduce((s, p) => s + sumM(p, 'impressions'), 0);
  const engagements = posts.reduce((s, p) => s + eng(p), 0);
  return {
    posts: posts.length,
    impressions,
    engagements,
    engagementRate: impressions ? +((engagements / impressions) * 100).toFixed(2) : 0,
  };
}

router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const days = Math.min(Math.max(parseInt(req.query.days) || 30, 1), 365);
    const tz = parseInt(req.query.tzOffset) || 0; // minutes, as from Date.getTimezoneOffset()
    const local = (d) => new Date(new Date(d).getTime() - tz * 60000); // shifts so getUTC* reads local time

    const end = new Date();
    const start = new Date(end.getTime() - days * 86400000);
    const prevStart = new Date(start.getTime() - days * 86400000);

    const all = await Post.find({
      user: req.user._id,
      status: 'published',
      publishedAt: { $gte: prevStart, $lte: end },
    });
    const current = all.filter((p) => p.publishedAt >= start);
    const previous = all.filter((p) => p.publishedAt < start);

    const cur = totals(current);
    const prev = totals(previous);

    // Daily timeline
    const byDay = {};
    for (let i = days - 1; i >= 0; i--) {
      const key = local(new Date(end.getTime() - i * 86400000)).toISOString().slice(0, 10);
      byDay[key] = { date: key, impressions: 0, engagements: 0, posts: 0 };
    }
    current.forEach((p) => {
      const row = byDay[local(p.publishedAt).toISOString().slice(0, 10)];
      if (row) {
        row.impressions += sumM(p, 'impressions');
        row.engagements += eng(p);
        row.posts += 1;
      }
    });

    // Platform breakdown
    const plat = {};
    current.forEach((p) =>
      p.metrics.forEach((m) => {
        const r = (plat[m.platform] ||= { platform: m.platform, impressions: 0, engagements: 0, posts: 0 });
        r.impressions += m.impressions;
        r.engagements += m.likes + m.comments + m.shares + m.clicks;
        r.posts += 1;
      })
    );

    // Best hours to post (average engagement per post)
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, total: 0, count: 0 }));
    current.forEach((p) => {
      const h = hours[local(p.publishedAt).getUTCHours()];
      h.total += eng(p);
      h.count += 1;
    });
    const byHour = hours.map((h) => ({ hour: h.hour, avgEngagement: h.count ? Math.round(h.total / h.count) : 0 }));

    const topPosts = [...current]
      .sort((a, b) => eng(b) - eng(a))
      .slice(0, 5)
      .map((p) => ({
        _id: p._id,
        content: p.content,
        platforms: p.platforms,
        publishedAt: p.publishedAt,
        impressions: sumM(p, 'impressions'),
        engagements: eng(p),
      }));

    const scheduled = await Post.countDocuments({ user: req.user._id, status: 'scheduled' });

    res.json({
      days,
      totals: { ...cur, scheduled },
      change: {
        posts: delta(cur.posts, prev.posts),
        impressions: delta(cur.impressions, prev.impressions),
        engagements: delta(cur.engagements, prev.engagements),
        engagementRate: delta(cur.engagementRate, prev.engagementRate),
      },
      timeline: Object.values(byDay),
      byPlatform: Object.values(plat),
      byHour,
      topPosts,
    });
  })
);

module.exports = router;
