// Daily exchange rates (units per 1 USD) for the price converter in /fx.js. Cached at the edge for 6 hours.
const CODES = ['KWD', 'SAR', 'AED', 'QAR', 'BHD', 'OMR', 'EGP', 'JOD', 'IQD', 'LBP', 'TRY', 'EUR', 'GBP'];

module.exports = async (req, res) => {
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(6000) });
    const j = await r.json();
    if (j.result !== 'success') throw new Error(j['error-type'] || 'bad result');
    const rates = {};
    for (const c of CODES) if (j.rates[c] > 0) rates[c] = j.rates[c];
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ rates, updated: j.time_last_update_utc });
  } catch (e) {
    console.error('fx', e && e.message);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'rates' });
  }
};
