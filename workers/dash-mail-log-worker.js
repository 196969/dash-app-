// Item 598 · the Dash Raptor BCC logging address (Cloudflare Email Worker). A person adds their address, log+<token>@<logging domain>,
// as BCC on an email to a client or prospect; Dash Raptor logs it as an activity on each CRM contact among the sender and recipients.
// Only the headers are read: from, to, cc, subject, date, message-id. The body and attachments are never read, kept or forwarded, and
// the message is not delivered anywhere else. The token is the secret; the Supabase key here is the public anon key, and the
// database function public.dash_log_email (supabase/022) decides everything else (unknown token refused, 2,000 a day at most).
// Set in the Worker: SUPABASE_URL and SUPABASE_ANON_KEY (plain text variables). Route: Email Routing › catch-all on the logging
// subdomain › Send to Worker › dash-mail-log.
const EM = /[A-Za-z0-9._%+'-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
export function emails(h) { return String(h || '').match(EM) || []; }
export function tokenOf(to) { const m = /^[^+@]+\+([a-z0-9]{24})@/i.exec(String(to || '')); return m ? m[1].toLowerCase() : ''; }
export function isoDay(h) { const d = new Date(String(h || '')); return isNaN(d) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10); }
export default {
  async email(message, env) {
    const token = tokenOf(message.to); if (!token) { message.setReject('Unknown logging address'); return; }
    const h = message.headers; const people = [...new Set(emails(h.get('to')).concat(emails(h.get('cc'))).map(x => x.toLowerCase()))].filter(x => !/^[^+@]+\+[a-z0-9]{24}@/i.test(x)).slice(0, 50);
    const body = { p_token: token, p_from: (emails(h.get('from'))[0] || message.from || '').toLowerCase(), p_to: people, p_subject: String(h.get('subject') || '').slice(0, 200),
      p_date: isoDay(h.get('date')), p_msgid: String(h.get('message-id') || '').slice(0, 300) || ('cf:' + Date.now()) };
    const r = await fetch(env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/dash_log_email', { method: 'POST', headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok && /Unknown logging address/.test(await r.text())) message.setReject('Unknown logging address');
  }
};
