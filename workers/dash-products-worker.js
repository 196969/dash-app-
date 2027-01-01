// Cloudflare Worker "dash-products" · Item 586 (13 Dec 2026). One Worker serves each Dash customer product on its own address, as
// "dash-ascend" serves Dash Ascend: raptor. (Item 642: the Dash Raptor standalone, app-raptor.html; crm. serves the same page), growth., books. (Item 643: the Dash Books standalone, app-dashbooks.html), publishing. (Item 644: Dash Publishing, app-publishing.html), legal., portal., learn. and mentor.dashriteadvisory.com. It serves only that product's
// own page and the shared kit from the Dash build on GitHub Pages, never any other page, and adds security headers.
// Set up once by the Chair in Cloudflare (Workers & Pages > Create > Worker > paste this > Deploy), then add each address under the
// Worker's Settings > Domains & Routes > Add > Custom domain.
const ORIGIN = 'https://196969.github.io/dash-app-/';
const PAGES = { raptor: 'app-raptor.html', crm: 'app-raptor.html', growth: 'app-growth.html', books: 'app-dashbooks.html', publishing: 'app-publishing.html', legal: 'app-legal.html', portal: 'app-portal.html', learn: 'app-learn.html', mentorship: 'app-mentorship.html', mentor: 'app-mentorship.html' };
const OWN = { 'app-raptor.html': ['playbooks/Dash-Raptor-Playbook.docx'], 'app-dashbooks.html': ['playbooks/Dash-Books-Playbook.docx'], 'app-publishing.html': ['playbooks/Dash-Publishing-Playbook.docx', 'icons/pub-180.png', 'icons/pub-192.png', 'icons/pub-512.png'], 'app-learn.html': ['playbooks/Dash-Learning-and-Development-Playbook.docx'], 'app-mentorship.html': ['playbooks/Dash-Mentorship-Playbook.docx'], 'app-growth.html': ['playbooks/Dash-Growth-Playbook.docx'], 'app-legal.html': ['playbooks/Dash-Legal-Playbook.docx'] };   // Item 642: files only that product's address serves
const SHARED = ['sw.js', 'dash-theme.css', 'dash-shell.js', 'dash-product.js', 'dash-product.css', 'icons/dash-mono-180.png', 'icons/dash-mono-192.png', 'icons/dash-mono-512.png'];
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://dash-api-steel.vercel.app https://euunkzuepjetjqkjchqz.supabase.co wss://euunkzuepjetjqkjchqz.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
export default {
  async fetch(req) {
    const url = new URL(req.url); const sub = url.hostname.split('.')[0]; const page = PAGES[sub];
    if (!page) return new Response('Not found', { status: 404 });
    let path = url.pathname.replace(/^\/+/, '');
    if (path === '' || path === 'index.html') path = page;
    const own = path === page || path === page.replace('.html', '.webmanifest') || (OWN[page] || []).includes(path);
    if (!own && !SHARED.includes(path)) return new Response('Not found', { status: 404 });
    const r = await fetch(ORIGIN + path + url.search, { cf: { cacheTtl: 60 } });
    if (!r.ok) return new Response('Not found', { status: 404 });
    const h = new Headers(r.headers);
    h.set('Content-Security-Policy', CSP); h.set('X-Content-Type-Options', 'nosniff'); h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    h.set('X-Frame-Options', 'DENY'); h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()'); h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    return new Response(r.body, { status: r.status, headers: h });
  }
};
