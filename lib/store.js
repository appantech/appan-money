// Temporary in-memory store (swap back to a database adapter when connecting your database).
const crypto = require('crypto');

const TABLES = {
  users: new Set([
    'id',
    'name',
    'email',
    'phone',
    'role',
    'kycStatus',
    'passwordHash',
    'resetTokenHash',
    'resetExpiresAt',
    'createdAt',
  ]),
  enquiries: new Set([
    'id',
    'userId',
    'name',
    'email',
    'phone',
    'topic',
    'message',
    'status',
    'createdAt',
  ]),
  requests: new Set([
    'id',
    'userId',
    'type',
    'name',
    'email',
    'phone',
    'amount',
    'frequency',
    'category',
    'years',
    'goal',
    'notes',
    'status',
    'createdAt',
  ]),
};

const NULLABLE_INT_OR_NUM = new Set(['years', 'amount']);

const stores = {
  users: [],
  enquiries: [],
  requests: [],
};

function getAllowedColumns(table) {
  const cols = TABLES[table];
  if (!cols) throw new Error(`Unknown store table: ${table}`);
  return cols;
}

function normalizeValue(key, val) {
  if (NULLABLE_INT_OR_NUM.has(key) && val === '') return null;
  return val;
}

function duplicateEmailError() {
  const err = new Error('An account with this email already exists.');
  err.code = '23505';
  return err;
}

async function insert(table, data) {
  const allowed = getAllowedColumns(table);
  const record = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  for (const [key, val] of Object.entries(data)) {
    if (!allowed.has(key) || val === undefined) continue;
    record[key] = normalizeValue(key, val);
  }

  if (table === 'users' && record.email) {
    const cleanEmail = String(record.email).trim().toLowerCase();
    if (stores.users.some((u) => String(u.email).toLowerCase() === cleanEmail)) {
      throw duplicateEmailError();
    }
  }

  stores[table].push({ ...record });
  return { ...record };
}

async function list(table, { where = {}, orderBy = 'created_at DESC' } = {}) {
  const allowed = getAllowedColumns(table);
  for (const key of Object.keys(where)) {
    if (where[key] !== undefined && !allowed.has(key)) {
      throw new Error(`Unknown column ${key} on ${table}`);
    }
  }

  const rows = stores[table].filter((row) =>
    Object.entries(where).every(([key, val]) => {
      if (val === undefined) return true;
      if (val === null) return row[key] == null;
      return row[key] === val;
    })
  );

  rows.sort((a, b) => {
    if (orderBy === 'name ASC') {
      return String(a.name || '').localeCompare(String(b.name || ''));
    }
    const ta = new Date(a.createdAt || 0).getTime();
    const tb = new Date(b.createdAt || 0).getTime();
    return orderBy === 'created_at ASC' ? ta - tb : tb - ta;
  });

  return rows.map((r) => ({ ...r }));
}

async function findById(table, id) {
  getAllowedColumns(table);
  if (!id) return null;
  const row = stores[table].find((r) => r.id === String(id));
  return row ? { ...row } : null;
}

async function findOne(table, predicate) {
  getAllowedColumns(table);
  const row = stores[table].find((r) => predicate({ ...r }));
  return row ? { ...row } : null;
}

async function update(table, id, data) {
  const allowed = getAllowedColumns(table);
  const row = stores[table].find((r) => r.id === String(id));
  if (!row) return null;

  const patch = {};
  for (const [key, val] of Object.entries(data)) {
    if (key === 'id' || val === undefined) continue;
    if (!allowed.has(key)) throw new Error(`Unknown column ${key} on ${table}`);
    patch[key] = normalizeValue(key, val);
  }

  if (table === 'users' && patch.email) {
    const cleanEmail = String(patch.email).trim().toLowerCase();
    if (stores.users.some((u) => u.id !== row.id && String(u.email).toLowerCase() === cleanEmail)) {
      throw duplicateEmailError();
    }
  }

  Object.assign(row, patch);
  return { ...row };
}

module.exports = { insert, list, findById, findOne, update };
