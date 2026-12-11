// Reward box sign-up: forwards the visitor's details to the clinic's n8n database.
// The prize is sent to the visitor on WhatsApp by the clinic team after the details are saved.

const HOOK = process.env.REWARD_HOOK || 'https://dr-mohammadawes.app.n8n.cloud/webhook/reward-signup';
const KEY = process.env.REWARD_KEY;

const clip = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
  if (!KEY) { res.status(503).json({ error: 'not_configured' }); return; }
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const d = {
    first_name: clip(b.first_name, 60),
    last_name: clip(b.last_name, 60),
    birth_date: clip(b.birth_date, 10),
    email: clip(b.email, 120),
    whatsapp: clip(b.whatsapp, 25),
    area: clip(b.area, 80),
    prize: clip(b.prize, 120),
    prize_code: clip(b.prize_code, 20),
    consent: b.consent === true
  };
  const digits = d.whatsapp.replace(/\D/g, '');
  if (d.birth_date && !/^\d{4}-\d{2}-\d{2}$/.test(d.birth_date)) d.birth_date = '';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) d.email = '';
  if (!d.first_name || digits.length < 9) {
    res.status(400).json({ error: 'invalid' });
    return;
  }
  try {
    const r = await fetch(HOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-rw-key': KEY },
      body: JSON.stringify(d)
    });
    if (!r.ok) { console.error('reward hook', r.status); res.status(502).json({ error: 'save' }); return; }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('reward hook', e && e.message);
    res.status(502).json({ error: 'save' });
  }
};
