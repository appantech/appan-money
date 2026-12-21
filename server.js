require('./lib/env');
const crypto = require('crypto');
const path = require('path');
const express = require('express');
const session = require('express-session');
const content = require('./data/content');
const funds = require('./data/funds');
const legal = require('./data/legal');
const audiences = require('./data/audiences');
const { FUND_CATEGORIES } = require('./data/statuses');
const auth = require('./lib/auth');

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET must be set in production.');
  process.exit(1);
}

let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.warn('SESSION_SECRET is not set; generating an ephemeral secret for this process.');
  sessionSecret = crypto.randomBytes(32).toString('hex');
}

// Register ejs explicitly: Express would otherwise require() it by name at runtime,
// which the single-binary build (scripts/build-release.sh) cannot see.
app.engine('ejs', require('ejs').__express);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

// ---------- Basic security headers ----------
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
});

app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProd ? '7d' : 0 }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use(
  session({
    name: 'am.sid',
    // Temporary default MemoryStore until a persistent database session store is connected.
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: 7 * 24 * 60 * 60 * 1000 },
  })
);
app.use((req, res, next) => {
  res.locals.current = req.path;
  next();
});
app.use(auth.loadUser);
app.use(auth.csrf);

// ---------- Shared template data & helpers ----------
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

Object.assign(app.locals, content, {
  funds,
  icons: require('./data/icons'),
  legalNav: Object.entries(legal.pages).map(([slug, p]) => ({ slug, title: p.title })),
  fmtDate: (iso) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
  fmtINR: (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0),
  fundCategory: (k) => FUND_CATEGORIES[k] || k,
  // Fills {tokens} in legal text; placeholders in [brackets] are highlighted.
  fill: (text) =>
    escapeHtml(text).replace(/\{(\w+)\}/g, (m, key) => {
      const v = legal.regulatory[key];
      if (v == null) return m;
      return v.startsWith('[') ? `<mark class="placeholder">${escapeHtml(v)}</mark>` : escapeHtml(v);
    }),
});

// ---------- Marketing pages ----------
const pages = [
  { route: '/', view: 'home', title: 'Invest Today. Build Towards Tomorrow.' },
  { route: '/products', view: 'products', title: 'Products' },
  { route: '/nivesh-sathi', view: 'nivesh-sathi', title: 'Nivesh Sathi' },
  { route: '/tools', view: 'tools', title: 'Tools' },
  { route: '/faq', view: 'faq', title: 'FAQ' },
  { route: '/about', view: 'about', title: 'About Us' },
];
for (const page of pages) {
  app.get(page.route, (req, res) => res.render(page.view, { title: page.title }));
}

// Fund category pages
for (const fund of Object.values(funds)) {
  app.get(`/products/${fund.slug}`, (req, res) => res.render('fund-category', { title: fund.name, fund }));
}

// Audience landing pages: /customer and /distributor
for (const [role, a] of Object.entries(audiences)) {
  app.get(a.route, (req, res) => {
    const isOwn = !!(res.locals.user && res.locals.user.role === role);
    res.render('audience', { title: a.title, a, isOwn });
  });
}

// Legal & regulatory pages
for (const [slug, page] of Object.entries(legal.pages)) {
  app.get(`/${slug}`, (req, res) => res.render('legal', { title: page.title, page, slug }));
}

// ---------- Accounts, dashboards & forms ----------
// This site's own login, sign-up and password pages are hidden: logins live on the
// main Appan Money site. The page files and routes are kept, but every request to
// them (GET or POST) is sent to the main site before it reaches routes/auth.js.
{
  const { site: s } = require('./data/content');
  const hidden = [
    [['/distributor/login'], s.distributorLoginUrl],
    [['/login', '/signup', '/get-started', '/forgot-password', '/reset-password'], s.customerLoginUrl],
  ];
  for (const [paths, url] of hidden) app.all(paths, (req, res) => res.redirect(303, url));
}
app.use(require('./routes/auth'));
app.use(require('./routes/dashboard'));
app.use(require('./routes/forms'));

// ---------- Errors ----------
app.use((req, res) => {
  res.status(404).render('not-found', { title: 'Page not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('message', {
    title: 'Something went wrong',
    heading: 'Something went wrong',
    text: 'Please try again in a moment. If the problem continues, contact us.',
    link: { href: '/', label: 'Back to Home' },
  });
});

app.listen(PORT, (err) => {
  // Express 5 hands listen errors (e.g. EADDRINUSE) to this callback instead of throwing
  if (err) {
    console.error(`Could not start on port ${PORT}: ${err.code || err.message}`);
    process.exit(1);
  }
  console.log(`Appan Money running at http://localhost:${PORT}`);
});
