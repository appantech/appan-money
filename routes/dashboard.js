const express = require('express');
const auth = require('../lib/auth');
const store = require('../lib/store');
const { validate } = require('../lib/validate');
const { STATUSES, KYC_STATUSES, REQUEST_TYPES, ENQUIRY_TOPICS } = require('../data/statuses');

const router = express.Router();

// ---------- Customer dashboard ----------
router.get('/dashboard', auth.requireRole('customer'), async (req, res) => {
  const [requests, enquiries] = await Promise.all([
    store.list('requests', { where: { userId: req.user.id } }),
    store.list('enquiries', { where: { userId: req.user.id } }),
  ]);

  res.render('dashboard/customer', {
    title: 'My dashboard',
    requests,
    enquiries,
    welcome: req.query.welcome === '1',
    STATUSES,
    KYC_STATUSES,
    REQUEST_TYPES,
    ENQUIRY_TOPICS,
  });
});

function renderProfile(res, extra = {}) {
  res.render('dashboard/profile', {
    title: 'My profile',
    values: { name: res.locals.user.name, phone: res.locals.user.phone },
    errors: {},
    pwdErrors: {},
    saved: false,
    pwdSaved: false,
    ...extra,
  });
}

router.get('/dashboard/profile', auth.requireRole('customer'), (req, res) => {
  renderProfile(res, {
    saved: req.query.saved === '1',
    pwdSaved: req.query.password === '1',
  });
});

router.post('/dashboard/profile', auth.requireRole('customer'), async (req, res) => {
  const { values, errors } = validate(req.body, {
    name: { required: true, label: 'Full name', max: 100 },
    phone: { required: true, phone: true, label: 'Mobile number', max: 20 },
  });

  if (Object.keys(errors).length) {
    return res.status(400).render('dashboard/profile', {
      title: 'My profile',
      values,
      errors,
      pwdErrors: {},
      saved: false,
      pwdSaved: false,
    });
  }

  await store.update('users', req.user.id, { name: values.name, phone: values.phone });
  res.redirect('/dashboard/profile?saved=1');
});

router.post('/dashboard/password', auth.requireRole('customer'), async (req, res) => {
  const fullUser = await store.findById('users', req.user.id);
  const { values, errors: pwdErrors } = validate(req.body, {
    current: { required: true, label: 'Current password', max: 200 },
    password: { required: true, min: 8, label: 'New password', max: 200 },
    confirm: { required: true, label: 'Confirm new password', max: 200 },
  });

  if (!pwdErrors.current && (!fullUser || !auth.verifyPassword(values.current, fullUser.passwordHash))) {
    pwdErrors.current = 'Current password is incorrect.';
  }
  if (!pwdErrors.confirm && values.password !== values.confirm) {
    pwdErrors.confirm = 'Passwords do not match.';
  }

  if (Object.keys(pwdErrors).length) {
    return res.status(400).render('dashboard/profile', {
      title: 'My profile',
      values: { name: req.user.name, phone: req.user.phone },
      errors: {},
      pwdErrors,
      saved: false,
      pwdSaved: false,
    });
  }

  await auth.setPassword(fullUser, values.password);
  res.redirect('/dashboard/profile?password=1');
});

// ---------- Distributor dashboard ----------
const VALID_TABS = new Set(['requests', 'enquiries', 'investors']);

router.get('/distributor/dashboard', auth.requireRole('distributor'), async (req, res) => {
  const tab = VALID_TABS.has(req.query.tab) ? req.query.tab : 'requests';
  const rawStatus = typeof req.query.status === 'string' ? req.query.status : '';
  const statusMap = tab === 'investors' ? KYC_STATUSES : STATUSES;
  const statusFilter = Object.prototype.hasOwnProperty.call(statusMap, rawStatus) ? rawStatus : '';

  const [allRequests, allEnquiries, allInvestors] = await Promise.all([
    store.list('requests'),
    store.list('enquiries'),
    store.list('users', { where: { role: 'customer' } }),
  ]);

  const requests = tab === 'requests' && statusFilter
    ? allRequests.filter((r) => r.status === statusFilter)
    : allRequests;
  const enquiries = tab === 'enquiries' && statusFilter
    ? allEnquiries.filter((e) => e.status === statusFilter)
    : allEnquiries;
  const investors = tab === 'investors' && statusFilter
    ? allInvestors.filter((u) => u.kycStatus === statusFilter)
    : allInvestors;

  res.render('dashboard/distributor', {
    title: 'Distributor dashboard',
    tab,
    statusFilter,
    counts: {
      requests: allRequests.length,
      newRequests: allRequests.filter((r) => r.status === 'new').length,
      enquiries: allEnquiries.length,
      newEnquiries: allEnquiries.filter((e) => e.status === 'new').length,
      investors: allInvestors.length,
    },
    requests,
    enquiries,
    investors,
    STATUSES,
    KYC_STATUSES,
    REQUEST_TYPES,
    ENQUIRY_TOPICS,
  });
});

router.post('/distributor/requests/:id/status', auth.requireRole('distributor'), async (req, res) => {
  const { values, errors } = validate(req.body, { status: { required: true, oneOf: Object.keys(STATUSES) } });
  if (!errors.status) {
    await store.update('requests', req.params.id, { status: values.status });
  }
  res.redirect('/distributor/dashboard?tab=requests');
});

router.post('/distributor/enquiries/:id/status', auth.requireRole('distributor'), async (req, res) => {
  const { values, errors } = validate(req.body, { status: { required: true, oneOf: Object.keys(STATUSES) } });
  if (!errors.status) {
    await store.update('enquiries', req.params.id, { status: values.status });
  }
  res.redirect('/distributor/dashboard?tab=enquiries');
});

router.post('/distributor/investors/:id/kyc', auth.requireRole('distributor'), async (req, res) => {
  const { values, errors } = validate(req.body, { status: { required: true, oneOf: Object.keys(KYC_STATUSES) } });
  if (!errors.status) {
    const target = await store.findById('users', req.params.id);
    if (target && target.role === 'customer') {
      await store.update('users', target.id, { kycStatus: values.status });
    }
  }
  res.redirect('/distributor/dashboard?tab=investors');
});

module.exports = router;
