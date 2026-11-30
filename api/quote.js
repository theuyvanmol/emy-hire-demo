// Vercel serverless function: receives a hire enquiry and emails it to the sales team.
//
// Set these in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY   API key from https://resend.com (free tier is fine)
//   QUOTE_TO         where enquiries go, e.g. sales@emyhire.co.uk
//   QUOTE_FROM       verified sender, e.g. "EMY Hire website <web@emyhire.co.uk>"
//
// Until RESEND_API_KEY is set the endpoint answers 503 and the site falls back
// to preparing the enquiry in the visitor's email app, so nothing is lost.

const MAX = { name: 120, email: 200, phone: 40, postcode: 20, start: 20, details: 4000, items: 40 };

function clean(value, max) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  // Honeypot: bots fill hidden fields, people don't.
  if (body.company_website) return res.status(200).json({ ok: true });

  const data = {
    name: clean(body.name, MAX.name),
    email: clean(body.email, MAX.email),
    phone: clean(body.phone, MAX.phone),
    postcode: clean(body.postcode, MAX.postcode),
    start: clean(body.start, MAX.start),
    details: clean(body.details, MAX.details),
    items: (Array.isArray(body.items) ? body.items : []).slice(0, MAX.items).map(i => clean(i, 160)).filter(Boolean),
    page: clean(body.page, 300),
  };

  if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !data.details) {
    return res.status(400).json({ ok: false, error: 'Please add your name, a valid email and some project details.' });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, fallback: true, error: 'Email sending is not configured yet.' });

  const rows = [
    ['Name', data.name], ['Email', data.email], ['Phone', data.phone], ['Project postcode', data.postcode],
    ['Hire start', data.start], ['Equipment', data.items.join(', ')], ['Details', data.details], ['Sent from', data.page],
  ].filter(([, v]) => v);

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2>New hire enquiry</h2><table cellpadding="6" style="border-collapse:collapse">${
    rows.map(([k, v]) => `<tr><th align="left" valign="top">${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`).join('')
  }</table>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.QUOTE_FROM || 'EMY Hire website <onboarding@resend.dev>',
        to: (process.env.QUOTE_TO || 'sales@emyhire.co.uk').split(',').map(s => s.trim()),
        reply_to: data.email,
        subject: `Hire enquiry – ${data.name}${data.postcode ? ' (' + data.postcode + ')' : ''}`,
        text, html,
      }),
    });
    if (!r.ok) throw new Error('Resend ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('quote send failed', err);
    return res.status(502).json({ ok: false, fallback: true, error: 'We could not send that just now.' });
  }
};

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
