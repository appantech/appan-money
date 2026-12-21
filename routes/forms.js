const express = require('express');
const store = require('../lib/store');
const { validate } = require('../lib/validate');
const { ENQUIRY_TOPICS, FUND_CATEGORIES } = require('../data/statuses');

const router = express.Router();

// Simple honeypot: bots fill every field, people never see "website".
const isBot = (body) => Boolean(body.website);

// ---------- Contact ----------
router.get('/contact', (req, res) => {
  const u = res.locals.user || {};
  const topic = ENQUIRY_TOPICS[req.query.topic] ? req.query.topic : 'general';
  res.render('contact', {
    title: 'Contact Us',
    values: { name: u.name, email: u.email, phone: u.phone, topic },
    errors: {},
    sent: req.query.sent === '1',
    ENQUIRY_TOPICS,
  });
});

router.post('/contact', async (req, res) => {
  if (isBot(req.body)) return res.redirect('/contact?sent=1');
  const { values, errors } = validate(req.body, {
    name: { required: true, label: 'Name', max: 100 },
    email: { required: true, email: true, label: 'Email', max: 200 },
    phone: { phone: true, max: 20 },
    topic: { required: true, oneOf: Object.keys(ENQUIRY_TOPICS) },
    message: { required: true, label: 'Message', max: 3000 },
  });
  if (Object.keys(errors).length) {
    return res.status(400).render('contact', { title: 'Contact Us', values, errors, sent: false, ENQUIRY_TOPICS });
  }
  await store.insert('enquiries', { ...values, userId: req.user ? req.user.id : null, status: 'new' });
  res.redirect('/contact?sent=1');
});

// ---------- Start SIP / Lumpsum requests ----------
const INVEST = {
  sip: {
    path: '/start-sip',
    title: 'Start a SIP',
    crumb: 'Start SIP',
    heading: 'Start Your SIP Journey',
    intro: 'Invest a fixed amount at regular intervals. Share your details and your Nivesh Sathi will help you choose suitable schemes, complete KYC and set up your SIP through an AMFI-registered Mutual Fund Distributor.',
    amountLabel: 'Monthly SIP amount (₹)',
    minAmount: 500,
    defaultAmount: 5000,
    calc: 'sip',
  },
  lumpsum: {
    path: '/lumpsum',
    title: 'Lumpsum Investment',
    crumb: 'Lumpsum Investment',
    heading: 'Make a One-Time Investment',
    intro: 'Invest a one-time amount in a mutual fund scheme. Share your details and your Nivesh Sathi will help you understand suitable options, complete KYC and place your investment through an AMFI-registered Mutual Fund Distributor.',
    amountLabel: 'Investment amount (₹)',
    minAmount: 1000,
    defaultAmount: 100000,
    calc: 'lumpsum',
  },
};

for (const [type, cfg] of Object.entries(INVEST)) {
  router.get(cfg.path, (req, res) => {
    const u = res.locals.user || {};
    const category = FUND_CATEGORIES[req.query.category] ? req.query.category : 'unsure';
    res.render('invest', {
      title: cfg.title,
      type,
      cfg,
      values: { name: u.name, email: u.email, phone: u.phone, amount: cfg.defaultAmount, category, years: 10, frequency: 'monthly' },
      errors: {},
      sent: req.query.sent === '1',
      FUND_CATEGORIES,
    });
  });

  router.post(cfg.path, async (req, res) => {
    if (isBot(req.body)) return res.redirect(`${cfg.path}?sent=1`);
    const rules = {
      name: { required: true, label: 'Name', max: 100 },
      email: { required: true, email: true, label: 'Email', max: 200 },
      phone: { required: true, phone: true, label: 'Mobile number', max: 20 },
      amount: { required: true, number: true, minValue: cfg.minAmount, label: 'Amount' },
      category: { required: true, oneOf: Object.keys(FUND_CATEGORIES) },
      years: { number: true, minValue: 1 },
      goal: { max: 100 },
      notes: { max: 1000 },
    };
    if (type === 'sip') rules.frequency = { required: true, oneOf: ['monthly', 'quarterly'] };
    const { values, errors } = validate(req.body, rules);
    if (!req.body.consent) errors.consent = 'Please confirm you have read the risk disclosure.';

    if (Object.keys(errors).length) {
      return res.status(400).render('invest', { title: cfg.title, type, cfg, values, errors, sent: false, FUND_CATEGORIES });
    }
    await store.insert('requests', { type, ...values, userId: req.user ? req.user.id : null, status: 'new' });
    res.redirect(`${cfg.path}?sent=1`);
  });
}

module.exports = router;
