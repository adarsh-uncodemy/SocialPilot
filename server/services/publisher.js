/**
 * Publishing service.
 *
 * publishToPlatform() is a stub that simulates a successful call. To go live, replace its body with
 * real calls (X API, Meta Graph API, LinkedIn API) using OAuth tokens stored per user/account.
 * Engagement numbers are simulated so the analytics dashboard has realistic data to show.
 */
const REACH = { twitter: 1200, facebook: 1500, instagram: 2200, linkedin: 900 };

function simulateMetrics(platform) {
  const impressions = Math.round(REACH[platform] * (0.5 + Math.random() * 1.5));
  const engagements = Math.round(impressions * (0.03 + Math.random() * 0.07));
  const likes = Math.round(engagements * 0.6);
  const comments = Math.round(engagements * 0.1);
  const shares = Math.round(engagements * 0.12);
  const clicks = Math.max(engagements - likes - comments - shares, 0);
  return { platform, impressions, likes, comments, shares, clicks };
}

async function publishToPlatform(platform, content) {
  // TODO: call the real platform API here.
  await new Promise((r) => setTimeout(r, 50));
  return { externalId: `${platform}_${Date.now()}`, content };
}

async function publishPost(post) {
  try {
    await Promise.all(post.platforms.map((p) => publishToPlatform(p, post.content)));
    post.metrics = post.platforms.map(simulateMetrics);
    post.status = 'published';
    post.publishedAt = new Date();
    if (!post.scheduledAt) post.scheduledAt = post.publishedAt;
    post.error = undefined;
  } catch (err) {
    post.status = 'failed';
    post.error = err.message;
  }
  await post.save();
  return post;
}

module.exports = { publishPost, simulateMetrics };
