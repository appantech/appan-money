// Runs the real server against a stand-in leadgen API.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { once } = require('node:events');
const { spawn } = require('node:child_process');

const KEY = 'test-key';
let leadgen;
let received;
let replyStatus;
const running = [];

before(async () => {
  leadgen = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      received.push({ method: req.method, url: req.url, headers: req.headers, body: JSON.parse(body) });
      res.writeHead(replyStatus, { 'Content-Type': 'application/json' }).end('{}');
    });
  });
  leadgen.listen(0, '127.0.0.1');
  await once(leadgen, 'listening');
});

after(() => {
  running.forEach((p) => p.kill());
  leadgen.close();
});

beforeEach(() => {
  received = [];
  replyStatus = 201;
});

async function freePort() {
  const s = http.createServer().listen(0, '127.0.0.1');
  await once(s, 'listening');
  const { port } = s.address();
  s.close();
  await once(s, 'close');
  return port;
}

async function startSite(env = {}) {
  const port = await freePort();
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env,
      NODE_ENV: 'test',
      SESSION_SECRET: 'test',
      PORT: String(port),
      LEADGEN_API_KEY: KEY,
      LEADGEN_API_URL: `http://127.0.0.1:${leadgen.address().port}/api/v1/leads`,
      ...env,
    },
  });
  running.push(child);
  child.log = '';
  child.stderr.on('data', (d) => (child.log += d));
  await once(child.stdout, 'data');
  return { base: `http://127.0.0.1:${port}`, child };
}

const FORM = {
  name: 'Esha Kapoor',
  email: 'esha@example.com',
  phone: '9820012345',
  amount: '5000',
  frequency: 'monthly',
  category: 'equity',
  years: '10',
  goal: 'Retirement Planning',
  notes: 'Call after 6pm',
  consent: '1',
};

async function submit(base, route, fields) {
  const page = await fetch(base + route);
  const cookie = page.headers.get('set-cookie').split(';')[0];
  const csrf = (await page.text()).match(/name="_csrf" value="([^"]+)"/)[1];
  return fetch(base + route, {
    method: 'POST',
    redirect: 'manual',
    headers: { cookie },
    body: new URLSearchParams({ _csrf: csrf, ...fields }),
  });
}

test('a SIP request is sent to leadgen', async () => {
  const { base } = await startSite();
  const res = await submit(base, '/start-sip', FORM);
  assert.equal(res.headers.get('location'), '/start-sip?sent=1');
  assert.equal(received.length, 1);
  assert.equal(received[0].method, 'POST');
  assert.equal(received[0].url, '/api/v1/leads');
  assert.equal(received[0].headers.authorization, `Bearer ${KEY}`);
  assert.equal(received[0].headers['content-type'], 'application/json');
  assert.deepEqual(received[0].body, {
    form: 'main',
    name: 'Esha Kapoor',
    email: 'esha@example.com',
    phone: '+91 98200 12345',
    whatsapp: '+91 98200 12345',
    message: 'Call after 6pm',
    fields: {
      source_form: 'SIP',
      sip_amount: '5000',
      frequency: 'Monthly',
      fund_category: 'Equity funds',
      investment_horizon: '10',
      financial_goal: 'Retirement Planning',
    },
  });
});

test('a lumpsum request is sent to leadgen', async () => {
  const { base } = await startSite();
  const res = await submit(base, '/lumpsum', { ...FORM, amount: '100000' });
  assert.equal(res.headers.get('location'), '/lumpsum?sent=1');
  assert.equal(received[0].headers.authorization, `Bearer ${KEY}`);
  assert.deepEqual(received.map((r) => r.body), [{
    form: 'main',
    name: 'Esha Kapoor',
    email: 'esha@example.com',
    phone: '+91 98200 12345',
    whatsapp: '+91 98200 12345',
    message: 'Call after 6pm',
    fields: {
      source_form: 'Lumpsum',
      lumpsum_amount: '100000',
      fund_category: 'Equity funds',
      investment_horizon: '10',
      financial_goal: 'Retirement Planning',
    },
  }]);
});

const CONTACT = { name: 'Esha Kapoor', email: 'esha@example.com', phone: '9820012345', topic: 'kyc', message: 'Help with KYC' };

test('a contact message is sent to leadgen', async () => {
  const { base } = await startSite();
  const res = await submit(base, '/contact', CONTACT);
  assert.equal(res.headers.get('location'), '/contact?sent=1');
  assert.equal(received[0].headers.authorization, `Bearer ${KEY}`);
  assert.deepEqual(received.map((r) => r.body), [{
    form: 'main',
    name: 'Esha Kapoor',
    email: 'esha@example.com',
    phone: '+91 98200 12345',
    whatsapp: '+91 98200 12345',
    message: 'Help with KYC',
    fields: { source_form: 'Contact', topic: 'KYC assistance' },
  }]);
});

test('a contact message without a mobile number is sent without phone fields', async () => {
  const { base } = await startSite();
  await submit(base, '/contact', { ...CONTACT, phone: '' });
  assert.equal(received.length, 1);
  assert.equal('phone' in received[0].body, false);
  assert.equal('whatsapp' in received[0].body, false);
});

for (const [route, fields] of [['/lumpsum', FORM], ['/contact', CONTACT]]) {
  test(`when leadgen rejects a ${route} lead, the visitor keeps their answers`, async () => {
    const { base } = await startSite();
    replyStatus = 500;
    const res = await submit(base, route, fields);
    const html = await res.text();
    assert.equal(res.status, 503);
    assert.match(html, /could not send your/);
    assert.match(html, /value="esha@example\.com"/);
  });
}

test('invalid and bot submissions are not sent', async () => {
  const { base } = await startSite();
  assert.equal((await submit(base, '/start-sip', { ...FORM, email: '' })).status, 400);
  assert.equal((await submit(base, '/start-sip', { ...FORM, website: 'spam' })).status, 302);
  assert.equal((await submit(base, '/contact', { ...CONTACT, message: '' })).status, 400);
  assert.equal((await submit(base, '/contact', { ...CONTACT, website: 'spam' })).status, 302);
  assert.equal(received.length, 0);
});

test('when leadgen rejects the lead, the visitor is asked to retry and keeps their answers', async () => {
  const { base, child } = await startSite();
  replyStatus = 500;
  const res = await submit(base, '/start-sip', FORM);
  const html = await res.text();
  assert.equal(res.status, 503);
  assert.match(html, /could not send your request/);
  assert.match(html, /value="esha@example\.com"/);
  assert.match(child.log, /leadgen.*500/i);
  assert.doesNotMatch(child.log, /esha|98200|test-key/i);
});

test('without an API key the form still works and the server logs the problem', async () => {
  const { base, child } = await startSite({ LEADGEN_API_KEY: '' });
  const res = await submit(base, '/start-sip', FORM);
  assert.equal(res.status, 302);
  assert.equal(received.length, 0);
  assert.match(child.log, /LEADGEN_API_KEY is not set/);
});
