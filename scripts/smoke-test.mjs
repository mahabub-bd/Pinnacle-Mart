/**
 * End-to-end smoke test against the running Next.js app and NestJS API.
 * Usage: node scripts/smoke-test.mjs
 */
const WEB = process.env.WEB_URL ?? 'http://localhost:3000';
const API = process.env.API_URL ?? 'http://localhost:4000';

const results = [];

function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
}

async function json(response) {
  return response.json().catch(() => ({}));
}

// 1. Reject a bad enquiry payload
{
  const response = await fetch(`${WEB}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', message: 'short' }),
  });
  const body = await json(response);
  check('Contact endpoint rejects invalid input', response.status === 400, body.message ?? '');
}

// 2. Accept a valid enquiry through the Next proxy, then remove it
let enquiryId = null;
{
  const response = await fetch(`${WEB}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Smoke Test',
      email: 'smoke.test@example.com',
      company: 'Testing Ltd',
      phone: '+880 1700-000000',
      service: 'Web platforms',
      budget: '$5k – $15k',
      message: 'Automated smoke test enquiry. Safe to delete — it is removed by this script.',
      source: 'smoke-test',
    }),
  });
  const body = await json(response);
  enquiryId = body.id ?? null;
  check('Contact form stores an enquiry', response.ok && Boolean(body.ok), JSON.stringify(body));
}

// 3. Login: wrong password rejected, correct password returns a session
{
  const bad = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pinnaclemart.com', password: 'wrong-password' }),
  });
  check('Wrong password is rejected', bad.status === 401);
}

let token = '';
{
  const response = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@pinnaclemart.com', password: 'Admin@12345' }),
  });
  const body = await json(response);
  token = body.token ?? '';
  check('Admin login returns a JWT', response.ok && token.length > 40);
}

const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

// 4. Public endpoints
for (const [label, path, minimum] of [
  ['Services are published', '/api/services', 5],
  ['Case studies are published', '/api/projects', 4],
  ['Insights are published', '/api/posts', 3],
  ['Team is published', '/api/team', 4],
  ['Testimonials are published', '/api/testimonials', 3],
]) {
  const response = await fetch(`${API}${path}`);
  const body = await json(response);
  check(label, Array.isArray(body) && body.length >= minimum, `${Array.isArray(body) ? body.length : 0} records`);
}

// 5. Protected endpoints
{
  const response = await fetch(`${API}/api/admin/stats`);
  check('Admin stats require a token', response.status === 401);
}
{
  const response = await fetch(`${API}/api/admin/stats`, { headers: auth });
  const body = await json(response);
  check('Admin stats return totals', response.ok && typeof body.totals?.inquiries === 'number');
}

// 6. CRUD a service through the admin API
let serviceId = null;
{
  const create = await fetch(`${API}/api/admin/services`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({
      title: 'Smoke Test Service',
      tagline: 'Temporary record created by the smoke test.',
      description: 'This service is created and deleted by scripts/smoke-test.mjs.',
      icon: 'code',
      features: ['One', 'Two'],
      order: 99,
      published: false,
    }),
  });
  const created = await json(create);
  serviceId = created.id ?? null;
  check('Create service', create.ok && Boolean(serviceId), created.slug ?? created.message ?? '');

  if (serviceId) {
    const patch = await fetch(`${API}/api/admin/services/${serviceId}`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ tagline: 'Updated by the smoke test.', published: true }),
    });
    const updated = await json(patch);
    check('Update service', patch.ok && updated.published === true);

    const remove = await fetch(`${API}/api/admin/services/${serviceId}`, {
      method: 'DELETE',
      headers: auth,
    });
    check('Delete service', remove.ok);
  }
}

// 7. Enquiry pipeline update and cleanup
{
  const list = await fetch(`${API}/api/admin/inquiries?page=1&limit=50`, { headers: auth });
  const body = await json(list);
  const record = body.items?.find((item) => item.id === enquiryId);
  check('New enquiry appears in the admin list', Boolean(record));

  if (record) {
    const patch = await fetch(`${API}/api/admin/inquiries/${record.id}`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ status: 'CONTACTED', notes: 'Smoke test note.' }),
    });
    const updated = await json(patch);
    check('Enquiry status and notes update', patch.ok && updated.status === 'CONTACTED');

    const remove = await fetch(`${API}/api/admin/inquiries/${record.id}`, {
      method: 'DELETE',
      headers: auth,
    });
    check('Enquiry delete', remove.ok);
  }
}

// 8. Pages render
for (const path of ['/', '/services', '/services/custom-software', '/work', '/work/northline-cold-chain', '/insights', '/insights/erp-replacement-slipping', '/about', '/contact', '/admin/login']) {
  const response = await fetch(`${WEB}${path}`);
  check(`Page ${path}`, response.status === 200, `HTTP ${response.status}`);
}

const failed = results.filter((item) => !item.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
process.exit(failed.length === 0 ? 0 : 1);
