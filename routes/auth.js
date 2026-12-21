const express = require('express');
const auth = require('../lib/auth');
const { validate } = require('../lib/validate');

const router = express.Router();

const ROLES = {
  customer: {
    loginPath: '/login',
    dashboard: '/dashboard',
    title: 'Customer login',
    heading: 'Welcome back',
    intro: 'Log in to view your profile, KYC status and investment requests.',
  },
  distributor: {
    loginPath: '/distributor/login',
    dashboard: '/distributor/dashboard',
    title: 'Distributor login',
    heading: 'Distributor login',
    intro: 'Log in to manage investor enquiries and investment requests.',
  },
};

function renderLogin(res, role, extra = {}) {
  const cfg = ROLES[role];
  res.render('auth/login', {
    title: cfg.title,
    role,
    cfg,
    values: {},
    error: null,
    notice: null,
    next: '',
    ...extra,
  });
}

function loginRoutes(role) {
  const cfg = ROLES[role];

  router.get(cfg.loginPath, (req, res) => {
    if (req.user && req.user.role === role) return res.redirect(cfg.dashboard);
    const notice =
      req.query.reset === '1' ? 'Your password has been updated. Please log in.' :
      req.query.registered === '1' ? 'Account created. Please log in.' : null;
    renderLogin(res, role, { next: auth.safeNext(req.query.next, ''), notice });
  });

  router.post(cfg.loginPath, async (req, res) => {
    const { values } = validate(req.body, { email: { max: 200 }, password: { max: 200 } });
    const key = `${req.ip}|${values.email.toLowerCase()}`;
    const next = auth.safeNext(req.body.next, '');

    if (auth.tooManyAttempts(key)) {
      res.status(429);
      return renderLogin(res, role, { values, next, error: 'Too many attempts. Please wait 15 minutes and try again.' });
    }

    const user = await auth.findUserByEmail(values.email, role);
    if (!user || !auth.verifyPassword(req.body.password || '', user.passwordHash)) {
      auth.recordFailure(key);
      res.status(401);
      return renderLogin(res, role, { values, next, error: 'Incorrect email or password.' });
    }

    auth.clearFailures(key);
    // New session id on login prevents session fixation.
    req.session.regenerate((err) => {
      if (err) return res.status(500).send('Could not start session');
      req.session.userId = user.id;
      res.redirect(auth.safeNext(next, cfg.dashboard));
    });
  });
}

// Customers log in on the main Appan Money site: send any visit to the old page there.
router.get(ROLES.customer.loginPath, (req, res) => res.redirect(require('../data/content').site.customerLoginUrl));
loginRoutes('customer');
// Distributors log in on the main Appan Money site: send any visit to the old page there.
router.get(ROLES.distributor.loginPath, (req, res) => res.redirect(require('../data/content').site.distributorLoginUrl));
loginRoutes('distributor');

// ---------- Customer sign up ----------
const signupRules = {
  name: { required: true, label: 'Full name', max: 100 },
  email: { required: true, email: true, label: 'Email', max: 200 },
  phone: { required: true, phone: true, label: 'Mobile number', max: 20 },
  password: { required: true, min: 8, label: 'Password', max: 200 },
  confirm: { required: true, label: 'Confirm password', max: 200 },
};

router.get(['/signup', '/get-started'], (req, res) => {
  if (req.user && req.user.role === 'customer') return res.redirect('/dashboard');
  res.render('auth/signup', { title: 'Create your account', values: {}, errors: {} });
});

router.post('/signup', async (req, res) => {
  const { values, errors } = validate(req.body, signupRules);
  if (!errors.confirm && values.password !== values.confirm) errors.confirm = 'Passwords do not match.';
  if (!req.body.terms) errors.terms = 'Please accept the Terms & Conditions and Privacy Policy.';
  if (!errors.email && (await auth.findUserByEmail(values.email))) errors.email = 'An account with this email already exists. Try logging in.';

  if (Object.keys(errors).length) {
    delete values.password;
    delete values.confirm;
    return res.status(400).render('auth/signup', { title: 'Create your account', values, errors });
  }

  let user;
  try {
    user = await auth.createUser({ ...values, role: 'customer' });
  } catch (err) {
    if (err.code !== '23505') throw err; // unique email: someone signed up at the same moment
    delete values.password;
    delete values.confirm;
    return res.status(400).render('auth/signup', {
      title: 'Create your account',
      values,
      errors: { email: 'An account with this email already exists. Try logging in.' },
    });
  }
  req.session.regenerate((err) => {
    if (err) return res.redirect('/login?registered=1');
    req.session.userId = user.id;
    res.redirect('/dashboard?welcome=1');
  });
});

// ---------- Forgot / reset password ----------
router.get('/forgot-password', (req, res) => {
  res.render('auth/forgot', { title: 'Forgot password', sent: false, values: {}, error: null, devLink: null });
});

router.post('/forgot-password', async (req, res) => {
  const { values, errors } = validate(req.body, { email: { required: true, email: true, label: 'Email', max: 200 } });
  if (errors.email) {
    return res.status(400).render('auth/forgot', { title: 'Forgot password', sent: false, values, error: errors.email, devLink: null });
  }

  const user = await auth.findUserByEmail(values.email);
  let devLink = null;
  if (user) {
    const token = await auth.createResetToken(user);
    const link = `${req.protocol}://${req.get('host')}/reset-password?token=${token}`;
    // TODO: send `link` by email once an email service (SMTP, SES, SendGrid…) is configured.
    console.log(`[password reset] ${user.email}: ${link}`);
    if (process.env.NODE_ENV !== 'production') devLink = link;
  }
  // Same message whether or not the account exists, so emails can't be probed.
  res.render('auth/forgot', { title: 'Forgot password', sent: true, values, error: null, devLink });
});

router.get('/reset-password', async (req, res) => {
  const user = await auth.findUserByResetToken(req.query.token);
  res.render('auth/reset', { title: 'Set a new password', valid: !!user, token: req.query.token || '', errors: {} });
});

router.post('/reset-password', async (req, res) => {
  const user = await auth.findUserByResetToken(req.body.token);
  if (!user) return res.render('auth/reset', { title: 'Set a new password', valid: false, token: '', errors: {} });

  const { values, errors } = validate(req.body, {
    password: { required: true, min: 8, label: 'Password', max: 200 },
    confirm: { required: true, label: 'Confirm password', max: 200 },
  });
  if (!errors.confirm && values.password !== values.confirm) errors.confirm = 'Passwords do not match.';
  if (Object.keys(errors).length) {
    return res.status(400).render('auth/reset', { title: 'Set a new password', valid: true, token: req.body.token, errors });
  }

  await auth.setPassword(user, values.password);
  res.redirect(`${ROLES[user.role].loginPath}?reset=1`);
});

// ---------- Logout ----------
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('am.sid');
    res.redirect('/');
  });
});

module.exports = router;
