// Run with npm test. The test database disappears when the test exits.
process.env.SHOPNEST_DB = ':memory:';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const db = require('../database');
let server, url;

before(async () => {
  await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
  url = 'http://127.0.0.1:' + server.address().port;
});
after(() => { server.close(); db.close(); });

function browser() {
  let cookie = '';
  return async (path, body, status = 200) => {
    const response = await fetch(url + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(body)
    });
    if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    assert.equal(response.status, status, path);
    return response.json();
  };
}

test('Catalogue and details are available. Private files are outside the website.', async () => {
  const read = browser();
  const products = await read('/api/products');
  assert.equal(products.length, 45);
  assert.equal(new Set(products.map(p => p.name)).size, 45);
  assert.equal(new Set(products.map(p => p.photo)).size, 45);
  assert.equal(new Set(products.map(p => p.category)).size, 6);
  for (const p of products) {
    assert.ok(p.price > 0 && p.description && p.photo >= 1 && p.photo <= 45);
    assert.deepEqual(await read('/api/products/' + p.id), p);
  }
  for (const suffix of ['', '-2', '-3', '-4', '-5']) {
    const response = await fetch(url + '/assets/products' + suffix + '.png');
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.ok((await response.arrayBuffer()).byteLength > 0);
  }
  await read('/api/products/999', undefined, 404);
  for (const path of ['/server.js', '/database.js', '/shopnest.db']) {
    await read(path, undefined, 404);
  }
});

test('Register, log out, sign back in, validate quantities and prices, isolate orders', async () => {
  const alice = browser(), bob = browser();
  const info = { name: 'Alice', email: 'demo@example.com', password: 'example-only-789' };
  const order = { address: '12 Demo Road, Test City', pin: '400001',
    items: [{ id: 1, quantity: 2, price: 0 }, { id: 4, quantity: 1 }], total: 0 };
  await alice('/api/orders', order, 401);
  await alice('/api/register', { ...info, password: 'short' }, 400);
  const user = await alice('/api/register', info, 201);
  assert.equal(user.email, info.email);
  assert.equal(user.password_hash, undefined);
  assert.notEqual(db.prepare('SELECT password_hash FROM users').get().password_hash, info.password);
  await alice('/api/register', info, 409);
  await alice('/api/logout', {});
  assert.equal(await alice('/api/me'), null);
  await alice('/api/login', { ...info, password: 'incorrect' }, 401);
  await alice('/api/login', info);
  for (const items of [[], [{ id: 1, quantity: -1 }], [{ id: 999, quantity: 2 }],
    [{ id: 4, quantity: 1 }, { id: 4, quantity: 1 }]]) {
    await alice('/api/orders', { ...order, items }, 400);
  }
  await alice('/api/orders', { ...order, pin: '12' }, 400);
  assert.deepEqual(await alice('/api/orders'), []);
  const placed = await alice('/api/orders', order, 201);
  assert.equal(placed.total, 2 * 1899 + 2299);
  const history = await alice('/api/orders');
  assert.equal(history.length, 1);
  assert.equal(history[0].items.length, 2);
  assert.equal(history[0].id, placed.id);
  await bob('/api/register', { ...info, email: 'second@example.com' }, 201);
  assert.deepEqual(await bob('/api/orders'), []);
});

test('Checkout supports all 45 products together, with prices from SQLite', async () => {
  const customer = browser();
  await customer('/api/register', { name: 'Test Buyer', email: 'all@example.com', password: 'example-only-789' }, 201);
  const catalogue = await customer('/api/products');
  const items = catalogue.map(product => ({ id: product.id, quantity: 1 }));
  const order = await customer('/api/orders', { address: '12 Example Road, Demo City', pin: '400001', items }, 201);
  assert.equal(order.total, catalogue.reduce((total, product) => total + product.price, 0));
  const [saved] = await customer('/api/orders');
  assert.equal(saved.items.length, 45);
});
