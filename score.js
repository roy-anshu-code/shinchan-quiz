// Vercel serverless function: saves scores and serves the leaderboard.
// Needs a Redis database (Vercel Marketplace -> Upstash Redis) and an ADMIN_PASSWORD env variable.

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd) {
  if (!URL_ || !TOKEN) throw new Error('DB_NOT_CONFIGURED');
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const d = await r.json();
  if (d.error) throw new Error('DB_ERROR: ' + d.error);
  return d.result;
}

const rank = (a, b) => b.score - a.score || a.time - b.time;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
      const score = Number(b.score);
      const time = Number(b.time);
      if (name.length < 2 || !Number.isInteger(score) || score < 0 || score > 10 || !(time >= 0 && time <= 200)) {
        return res.status(400).json({ error: 'Invalid data' });
      }
      await redis(['LPUSH', 'scores', JSON.stringify({ name, score, time, at: Date.now() })]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'GET') {
      const rows = (await redis(['LRANGE', 'scores', 0, 4999])).map((s) => JSON.parse(s));
      if (req.query.all) {
        const adminPw = (process.env.ADMIN_PASSWORD || '').trim();
        if (!adminPw) return res.status(500).json({ error: 'ADMIN_NOT_SET' });
        if (String(req.headers['x-admin-password'] || '').trim() !== adminPw) {
          return res.status(401).json({ error: 'Unauthorized' });
        }
        return res.status(200).json({ all: rows }); // newest first
      }
      const top = rows.sort(rank).slice(0, 10).map(({ name, score, time }) => ({ name, score, time }));
      return res.status(200).json({ top });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    const code = e.message === 'DB_NOT_CONFIGURED' ? 'DB_NOT_CONFIGURED' : 'Server error';
    res.status(500).json({ error: code });
  }
};
