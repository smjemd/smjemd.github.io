import { createHash } from 'node:crypto';

const recipient = 'javadcreate@gmail.com';
const fields = [
  ['name', 'Full name', 100], ['email', 'Email', 254], ['channel', 'YouTube or Instagram', 500],
  ['shortsPerMonth', 'Shorts per month', 10], ['budgetPerVideo', 'Budget per video (USD)', 20],
  ['references', 'Style references', 2000], ['project', 'About the project', 5000]
];
const json = (body, status = 200, extra = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
const fail = (message, status = 400) => json({ ok: false, message }, status);
const httpUrl = value => {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url : null; } catch { return null; }
};
const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export async function POST(request) {
  const origin = request.headers.get('origin');
  const ownOrigin = new URL(request.url).origin;
  if (!origin || ![ownOrigin, 'https://javadcreate.top', 'https://www.javadcreate.top'].includes(origin)) return fail('Please send your application from this website.', 403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail('Please use the application form to send your details.', 415);
  if (Number(request.headers.get('content-length')) > 16000) return fail('Your application is too long. Please shorten it.', 413);
  let body;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 16000) return fail('Your application is too long. Please shorten it.', 413);
    body = JSON.parse(raw);
  } catch { return fail('We could not read your application. Please try again.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Please fill out the application form.');
  if (body.website) return fail('Your application could not be sent. Please email javadcreate@gmail.com.');
  const values = {};
  for (const [key, label, max] of fields) {
    if (typeof body[key] !== 'string' || !body[key].trim() || body[key].trim().length > max) return fail(`Please check ${label.toLowerCase()}.`);
    values[key] = body[key].trim();
  }
  if (values.name.length < 2 || /[\r\n\x00-\x1f\x7f]/.test(values.name)) return fail('Please enter your full name.');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(values.email) || /[\r\n\x00-\x1f\x7f]/.test(values.email)) return fail('Please enter a valid email address.');
  const channel = httpUrl(values.channel);
  if (!channel || !/^(www\.|m\.)?(youtube\.com|instagram\.com|youtu\.be)$/i.test(channel.hostname) || channel.pathname.length <= 1) return fail('Please enter a YouTube or Instagram profile link.');
  if (!/^\d+$/.test(values.shortsPerMonth) || +values.shortsPerMonth < 1 || +values.shortsPerMonth > 1000) return fail('Shorts per month must be a whole number from 1 to 1,000.');
  if (!/^\d+(\.\d{1,2})?$/.test(values.budgetPerVideo) || +values.budgetPerVideo < 1 || +values.budgetPerVideo > 100000) return fail('Please enter a budget between 1 and 100,000 USD.');
  const links = values.references.split(/\s+/).filter(Boolean);
  if (links.length < 1 || links.length > 5 || !links.every(httpUrl)) return fail('Add 1–5 style reference links, with one link per line.');
  if (values.project.length < 10) return fail('Please add a little more detail about your project.');
  if (typeof body.submissionId !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.submissionId)) return fail('Please refresh the page and try again.');
  const domain = process.env.RESEND_EMAIL_DOMAIN?.trim();
  if (!process.env.RESEND_API_KEY || !domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    console.error('Application email configuration is missing or invalid.');
    return fail('Applications are temporarily unavailable. Please email javadcreate@gmail.com.', 503);
  }
  const text = 'New portfolio application\n\n' + fields.map(([key, label]) => `${label}:\n${values[key]}`).join('\n\n') + `\n\nApplication ID: ${body.submissionId}\nSource: javadcreate.top`;
  const html = `<div style="font:16px/1.6 Arial,sans-serif;color:#321157;max-width:680px;margin:auto"><h1 style="font-size:26px">New portfolio application</h1>${fields.map(([key, label]) => `<div style="border-bottom:1px solid #ded0ec;padding:16px 0"><strong>${label}</strong><div style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(values[key])}</div></div>`).join('')}<p style="font-size:12px;color:#72617e">Application ID: ${body.submissionId}<br>Source: javadcreate.top</p></div>`;
  const fingerprint = createHash('sha256').update(JSON.stringify(values)).digest('hex');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `application/${body.submissionId}/${fingerprint}` },
      body: JSON.stringify({ from: `Javad Create Applications <applications@${domain}>`, to: [recipient], reply_to: values.email, subject: `New editing application — ${values.name}`, text, html }),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok || !result.id) {
      // Log only provider status/type, never visitor details or credentials.
      console.error('Application email rejected', { status: response.status, type: result.name || 'unknown' });
      return fail('Your application could not be sent right now. Please try again later or email javadcreate@gmail.com.', response.status === 429 ? 429 : 502);
    }
    console.info('Application email accepted', { emailId: result.id, applicationId: body.submissionId });
    return json({ ok: true });
  } catch (error) {
    console.error('Application email request failed', { type: error.name });
    return fail('We could not confirm delivery. Please try again or email javadcreate@gmail.com.', 502);
  }
}

export function GET() { return json({ ok: false, message: 'Please use the application form to send your details.' }, 405, { Allow: 'POST' }); }
