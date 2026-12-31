// Step 6B. Start this file from the project root with "node server.js".
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const path = require('node:path');
const db = require('./database');
const app = express();

app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '16kb' }));
app.use(session({
  name: 'shopnest.sid',
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 86400000 }
}));

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && !req.is('application/json')) {
    return res.status(415).json({ error: 'Send a JSON request.' });
  }
  next();
});

// 1. Product catalogue and product details
app.get('/api/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY id').all());
});

const findProduct = db.prepare('SELECT * FROM products WHERE id = ?');
app.get('/api/products/:id', (req, res) => {
  const product = findProduct.get(Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
});

// 2. Registration, login and logout
const clean = value => typeof value === 'string' ? value.trim() : '';
const byEmail = db.prepare('SELECT * FROM users WHERE email = ?');

function signIn(req, res, next, user, status) {
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.user = { id: user.id, name: user.name, email: user.email };
    res.status(status).json(req.session.user);
  });
}

app.get('/api/me', (req, res) => res.json(req.session.user || null));

app.post('/api/register', async (req, res, next) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: 'Use 2–60 characters for your name.' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Use at least 8 characters and at most 72 bytes for your password.' });
  }
  const hash = await bcrypt.hash(password, 12);
  const result = db.prepare(
    'INSERT OR IGNORE INTO users (name, email, password_hash) VALUES (?, ?, ?)'
  ).run(name, email, hash);
  if (!result.changes) return res.status(409).json({ error: 'Email already registered. Please sign in.' });
  signIn(req, res, next, byEmail.get(email), 201);
});

app.post('/api/login', async (req, res, next) => {
  const user = byEmail.get(clean(req.body?.email).toLowerCase());
  const password = req.body?.password;
  if (!user || typeof password !== 'string' || Buffer.byteLength(password) > 72 ||
      !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  signIn(req, res, next, user, 200);
});

app.post('/api/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('shopnest.sid').json({ ok: true });
  });
});

// 3. The server looks up prices in SQLite. It never trusts totals from the browser.
app.use('/api/orders', (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please sign in first.' });
  next();
});

const saveOrder = db.transaction((userId, address, pin, items) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = db.prepare(
    'INSERT INTO orders (user_id, address, pin, total) VALUES (?, ?, ?, ?)'
  ).run(userId, address, pin, total);
  const addLine = db.prepare('INSERT INTO order_items VALUES (?, ?, ?, ?)');
  for (const item of items) addLine.run(order.lastInsertRowid, item.id, item.quantity, item.price);
  return { id: order.lastInsertRowid, total };
});

app.post('/api/orders', (req, res) => {
  const address = clean(req.body?.address);
  const pin = clean(req.body?.pin);
  const items = req.body?.items;
  if (address.length < 8 || address.length > 250 || !/^[1-9]\d{5}$/.test(pin)) {
    return res.status(400).json({ error: 'Enter a full address and a 6-digit PIN code.' });
  }
  if (!Array.isArray(items) || !items.length || items.length > 50) {
    return res.status(400).json({ error: 'Your cart needs 1–50 different products.' });
  }
  const seen = new Set();
  const lines = [];
  for (const item of items) {
    const { id, quantity } = item || {};
    if (!Number.isSafeInteger(id) || seen.has(id) ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'Choose 1–10 of each product.' });
    }
    const product = findProduct.get(id);
    if (!product) return res.status(400).json({ error: 'Unknown product.' });
    seen.add(id);
    lines.push({ id, quantity, price: product.price });
  }
  res.status(201).json(saveOrder(req.session.user.id, address, pin, lines));
});

app.get('/api/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.session.user.id);
  const lines = db.prepare(`
    SELECT p.name, p.id, p.photo, i.quantity, i.price
    FROM order_items i JOIN products p ON p.id = i.product_id
    WHERE i.order_id = ?
  `);
  for (const order of orders) order.items = lines.all(order.id);
  res.json(orders);
});

app.use((req, res) => res.status(404).json({ error: 'Page not found.' }));
app.use((error, req, res, next) => {
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: 'Check your request data.' });
  }
  console.error(error.message);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log('ShopNest running at http://127.0.0.1:' + port));
}
module.exports = app;
