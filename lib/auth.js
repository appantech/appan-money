const crypto = require('crypto');
const store = require('./store');

// ---------- Password hashing (scrypt + per-user random salt) ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = crypto.scryptSync(String(password), salt, expected.length);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

async function findUserByEmail(email, role) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;
  return store.findOne('users', (u) => String(u.email || '').toLowerCase() === cleanEmail && (!role || u.role === role));
}

async function createUser({ name, email, phone = '', password, role = 'customer' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  return store.insert('users', {
    name: String(name || '').trim(),
    email: cleanEmail,
    phone: String(phone || '').trim(),
    role,
    kycStatus: 'not_started',
    passwordHash: hashPassword(password),
  });
}

async function setPassword(user, password) {
  return store.update('users', user.id, {
    passwordHash: hashPassword(password),
    resetTokenHash: null,
    resetExpiresAt: null,
  });
}

// ---------- Password reset tokens ----------
function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

async function createResetToken(user) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 60 * 60 * 1000);
  await store.update('users', user.id, {
    resetTokenHash: hashToken(token),
    resetExpiresAt: expires,
  });
  return token;
}

async function findUserByResetToken(token) {
  if (!token || typeof token !== 'string') return null;
  const hashed = hashToken(token);
  return store.findOne(
    'users',
    (u) => u.resetTokenHash === hashed && u.resetExpiresAt && new Date(u.resetExpiresAt).getTime() > Date.now()
  );
}

// ---------- Rate limiting (15 min window, max 5 failed logins) ----------
// TODO(security): Move failed-attempt tracking to a shared store (e.g., Redis) for multi-instance production deployments.
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

function tooManyAttempts(key) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
}

function clearFailures(key) {
  attempts.delete(key);
}

// ---------- Express middleware & redirect helper ----------
function safeNext(next, fallback) {
  if (typeof next !== 'string') return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback;
  return trimmed;
}

async function loadUser(req, res, next) {
  res.locals.user = null;
  req.user = null;
  if (!req.session || !req.session.userId) return next();
  try {
    const user = await store.findById('users', req.session.userId);
    if (!user) {
      delete req.session.userId;
      return next();
    }
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      kycStatus: user.kycStatus,
      createdAt: user.createdAt,
    };
    req.user = safeUser;
    res.locals.user = safeUser;
    return next();
  } catch (err) {
    return next(err);
  }
}

function tokensMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function csrf(req, res, next) {
  if (!req.session) return next();
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;

  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const submitted = req.body && req.body._csrf;
    if (!tokensMatch(submitted, req.session.csrfToken)) {
      return res.status(403).render('message', {
        title: 'Session expired',
        heading: 'Please try again',
        text: 'Your form session expired or was invalid. Go back, refresh the page and submit again.',
        link: { href: req.originalUrl || '/', label: 'Go back' },
      });
    }
  }
  return next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      // Both logins live on the main Appan Money site.
      const { site } = require('../data/content');
      return res.redirect(role === 'distributor' ? site.distributorLoginUrl : site.customerLoginUrl);
    }
    if (req.user.role !== role) {
      return res.redirect(req.user.role === 'distributor' ? '/distributor/dashboard' : '/dashboard');
    }
    return next();
  };
}

// TODO(security): Consider adding optional MFA / OAuth login providers and leaked-password checks for production.

module.exports = {
  hashPassword,
  verifyPassword,
  findUserByEmail,
  createUser,
  setPassword,
  createResetToken,
  findUserByResetToken,
  tooManyAttempts,
  recordFailure,
  clearFailures,
  safeNext,
  loadUser,
  csrf,
  requireRole,
};
