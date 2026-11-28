const LIMITS = { twitter: 280, facebook: 600, instagram: 2200, linkedin: 1300 };

const TEMPLATES = {
  friendly: [
    (t) => `We've been working on something special around ${t} and we can't wait to share it with you. What do you think? 💬`,
    (t) => `Quick question for our community: what's your biggest win with ${t} this week? Tell us below 👇`,
    (t) => `Good things happen when you keep showing up. Here's to ${t} and everyone who makes it possible ✨`,
  ],
  professional: [
    (t) => `Insight of the week: ${t} is reshaping how teams plan and deliver results. Here is what we are seeing.`,
    (t) => `Three lessons we learned about ${t}, and how they changed our approach. Read more and share your view.`,
    (t) => `Consistency drives outcomes. A closer look at ${t} and what it means for your next quarter.`,
  ],
  witty: [
    (t) => `Plot twist: ${t} is not as hard as it looks. (Our coffee machine disagrees.) ☕`,
    (t) => `${t}: because "we'll post it later" has never once worked. 😅`,
    (t) => `Breaking news: ${t} just got a glow-up. You're welcome.`,
  ],
  inspirational: [
    (t) => `Small steps, big shifts. Let ${t} be the reason you start today. 🚀`,
    (t) => `Every great story begins with a decision. Make ${t} yours.`,
    (t) => `Progress beats perfection. Keep building toward ${t}.`,
  ],
};

function hashtagsFor(topic) {
  const words = topic.split(/\s+/).filter((w) => w.length > 3).slice(0, 2);
  const tags = words.map((w) => '#' + w.replace(/[^a-z0-9]/gi, ''));
  return [...tags, '#SocialPilot'].join(' ');
}

function fallback({ topic, tone, platform, count }) {
  const list = TEMPLATES[tone] || TEMPLATES.friendly;
  const tags = hashtagsFor(topic);
  const limit = LIMITS[platform] || 600;
  return list.slice(0, count).map((fn) => {
    const body = fn(topic);
    const full = platform === 'instagram' || platform === 'linkedin' ? `${body}\n\n${tags}` : `${body} ${tags}`;
    return full.length > limit ? full.slice(0, limit - 1).trimEnd() + '…' : full;
  });
}

async function withClaude({ topic, tone, platform, count }) {
  const limit = LIMITS[platform] || 600;
  const prompt =
    `Write ${count} distinct social media captions for ${platform} about: "${topic}". ` +
    `Tone: ${tone}. Each caption must be under ${limit} characters, include 1-3 relevant hashtags and, if the tone fits, at most one emoji. ` +
    `Reply with ONLY a JSON array of ${count} strings. No markdown, no explanation.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || 'claude-sonnet-5-5',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);
  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || '').join('').replace(/```json|```/g, '').trim();
  const arr = JSON.parse(text);
  if (!Array.isArray(arr) || !arr.length) throw new Error('Unexpected AI response');
  return arr.slice(0, count).map(String);
}

async function generateCaptions({ topic, tone = 'friendly', platform = 'instagram', count = 3 }) {
  count = Math.min(Math.max(Number(count) || 3, 1), 3);
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return { captions: await withClaude({ topic, tone, platform, count }), source: 'ai' };
    } catch (e) {
      console.warn('[captions] AI unavailable, using templates:', e.message);
    }
  }
  return { captions: fallback({ topic, tone, platform, count }), source: 'templates' };
}

module.exports = { generateCaptions };
