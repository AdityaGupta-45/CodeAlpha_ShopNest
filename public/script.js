// Step 7. All six pages share this script. The data-page attribute selects the page.
const $ = selector => document.querySelector(selector);
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const money = value => '₹' + value.toLocaleString('en-IN');
const productUrl = id => '/product.html?id=' + id;
let user = null;
let cart;
let toastTimer;

const paths = {
  search: 'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  bag: 'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
  person: 'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  arrow: 'M5 12h14m-7-7 7 7-7 7',
  back: 'M19 12H5m7-7-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  exit: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  star: 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5'
};
function icon(key) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="${paths[key]}"/></svg>`;
}
function escapeText(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}
function photo(p) {
  // Each image sheet has nine squares, numbered from the top left.
  const sheet = Math.ceil(p.photo / 9);
  const tile = ((p.photo - 1) % 9) + 1;
  return `<div class="photo sheet-${sheet} tile-${tile}" role="img" aria-label="${p.name}"></div>`;
}
async function api(path, data) {
  const options = data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  } : {};
  const response = await fetch('/api/' + path, options);
  const value = await response.json();
  if (!response.ok) {
    const error = new Error(value.error);
    error.status = response.status;
    throw error;
  }
  return value;
}
function notice(message, showCart = false) {
  const toast = $('#toast');
  toast.innerHTML = escapeText(message) + (showCart ? ' <a href="/cart.html">View cart →</a>' : '');
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}
function empty(title, text, href = '/', link = 'Explore products') {
  return `<div class="empty"><h2>${title}</h2><p>${text}</p>
    <a class="button" href="${href}">${link} ${icon('arrow')}</a></div>`;
}

// A guest can add items first. We merge that cart into their own cart at sign-in.
function key(account) {
  return 'shopnest:cart:' + (account?.id || 'guest');
}
function readCart(account) {
  const result = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key(account)) || '{}');
    for (const [id, count] of Object.entries(saved)) {
      if (/^[1-9]\d*$/.test(id) && Number.isInteger(count) && count >= 1 && count <= 10) {
        result[id] = count;
      }
    }
  } catch { /* Ignore malformed saved cart data. */ }
  return result;
}
function updateCart() {
  localStorage.setItem(key(user), JSON.stringify(cart));
  $('#count').textContent = Object.values(cart).reduce((sum, count) => sum + count, 0);
}
function addToCart(product, quantity = 1) {
  const next = (cart[product.id] || 0) + quantity;
  if (next > 10) {
    notice('Limit of 10 per product.', true);
    return;
  }
  cart[product.id] = next;
  updateCart();
  notice(product.name + ' added to cart', true);
}
function renderHeader() {
  const account = user
    ? `<a href="/orders.html" aria-label="My account and orders" class="account">${icon('person')}<span>${escapeText(user.name.split(' ')[0])}</span></a>
       <button id="logout" aria-label="Sign out" title="Sign out">${icon('exit')}</button>`
    : `<a class="account" aria-label="Sign in" href="/login.html${page === 'cart' ? '?next=cart' : ''}">${icon('person')}<span>Sign in</span></a>`;
  $('#header').innerHTML = `
    <a href="/" class="logo"><img src="/assets/mark.svg" width="35" height="35" alt="">ShopNest</a>
    <nav>
      <a href="/#catalogue" class="${page === 'index' || page === 'product' ? 'active' : ''}">Shop</a>
      <a href="/orders.html" class="${page === 'orders' ? 'active' : ''}">My orders</a>
    </nav>
    <form id="search" action="/" role="search">${icon('search')}
      <input aria-label="Search products" type="search" name="q" placeholder="Search products" maxlength="80">
    </form>
    <div class="actions">${account}
      <a class="bag" href="/cart.html" aria-label="Shopping cart">${icon('bag')}<span>Cart</span><b id="count"></b></a>
    </div>`;
  updateCart();
  if (user) $('#logout').onclick = async () => {
    try {
      await api('logout', {});
      location.assign('/');
    } catch (error) { notice(error.message); }
  };
}

function showFeature(products) {
  const slides = [
    [5, 'Active noise cancellation. Up to 40 hours of music.'],
    [2, 'Three levels of warm light for your desk or bedside.'],
    [4, 'Pocket-sized sound with 24 hours of battery life.']
  ];
  let index = 0;
  function show() {
    const [id, description] = slides[index];
    const product = products.find(p => p.id === id);
    const hero = $('#feature');
    hero.className = 'hero theme-' + index;
    hero.innerHTML = `
      <div class="feature-copy">
        <p class="eyebrow">${icon('star')} In the spotlight</p>
        <h1>${product.name}</h1><p>${description}</p>
        <div class="buy"><a class="button dark" href="${productUrl(id)}">Shop now ${icon('arrow')}</a>
          <strong>${money(product.price)}</strong></div>
      </div>
      ${photo(product)}
      <div class="controls">
        <span aria-live="polite">0${index + 1} <i>/</i> 03</span>
        <button aria-label="Previous feature" data-dir="-1">${icon('back')}</button>
        <button aria-label="Next feature" data-dir="1">${icon('arrow')}</button>
      </div>`;
    hero.querySelectorAll('button').forEach(button => {
      button.onclick = () => {
        const dir = button.dataset.dir;
        index = (index + Number(dir) + slides.length) % slides.length;
        show();
        $('#feature [data-dir="' + dir + '"]').focus({ preventScroll: true });
      };
    });
  }
  show();
}

async function catalogue() {
  const products = await api('products');
  showFeature(products);
  const input = $('#search input');
  input.value = params.get('q') || '';
  let filter = 'All';
  const categories = ['All', ...new Set(products.map(p => p.category))];
  $('#filters').innerHTML = categories.map(c => `<button>${c}</button>`).join('');
  function render() {
    const query = input.value.trim().toLowerCase();
    $('#feature').hidden = !!query;
    $('#filters').querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', button.textContent === filter);
    });
    const matches = products.filter(p => (filter === 'All' || p.category === filter) &&
      [p.name, p.category, p.description, p.color].join(' ').toLowerCase().includes(query));
    const sort = $('#sort').value;
    if (sort === 'low') matches.sort((a, b) => a.price - b.price);
    if (sort === 'high') matches.sort((a, b) => b.price - a.price);
    if (sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name));
    $('#catalogue-title').textContent = query ? 'Results' : filter === 'All' ? 'Shop all' : filter;
    $('#product-count').textContent = matches.length;
    $('#product-count').setAttribute('aria-label', matches.length + (matches.length === 1 ? ' product' : ' products'));
    $('#results').textContent = query ? 'Showing matches for “' + input.value.trim() + '”' : '';
    $('#products').innerHTML = matches.map(p => `
      <article class="card">
        <a href="${productUrl(p.id)}">
          <div class="crop">${photo(p)}</div>
          <div class="pair"><h3>${p.name}</h3><strong>${money(p.price)}</strong></div>
          <p>${p.category} · ${p.color}</p>
        </a>
        <button data-add="${p.id}" aria-label="Add ${p.name} to cart" title="Add to cart">${icon('plus')}</button>
      </article>`).join('') || empty('No matches', 'Try another name or category.', '/#catalogue', 'Clear filters');
  }
  $('#filters').onclick = event => {
    if (event.target.matches('button')) { filter = event.target.textContent; render(); }
  };
  $('#products').onclick = event => {
    const button = event.target.closest('[data-add]');
    if (button) addToCart(products.find(p => p.id === Number(button.dataset.add)));
  };
  input.oninput = render;
  $('#search').onsubmit = event => { event.preventDefault(); render(); };
  $('#sort').onchange = render;
  render();
}

// Reusable quantity controls for the detail page and the cart.
function stepper(count, name) {
  return `<div class="stepper">
    <button type="button" aria-label="Decrease ${name}" data-change="-1" ${count <= 1 ? 'disabled' : ''}>−</button>
    <b>${count}</b>
    <button type="button" aria-label="Increase ${name}" data-change="1" ${count >= 10 ? 'disabled' : ''}>+</button>
  </div>`;
}
async function detail() {
  const id = Number(params.get('id'));
  const p = await api('products/' + id);
  document.title = p.name + ' | ShopNest';
  $('#product').innerHTML = `${photo(p)}
    <div class="details">
      <p class="eyebrow">${p.category} / ${p.color}</p><h1>${p.name}</h1>
      <h2>${money(p.price)}</h2><p class="muted">${p.description}</p>
      <div class="purchase"><div id="quantity"></div>
        <button class="button" id="add">${icon('bag')} Add to cart</button></div>
      <p class="hint">Free delivery · Cash on delivery</p>
    </div>`;
  let quantity = 1;
  const selector = $('#quantity');
  selector.innerHTML = stepper(quantity, p.name);
  selector.onclick = event => {
    const change = event.target.dataset.change;
    if (!change) return;
    quantity += Number(change);
    selector.innerHTML = stepper(quantity, p.name);
  };
  $('#add').onclick = () => addToCart(p, quantity);
}

// Show an error beside the relevant form and prevent double submissions.
function handleForm(form, submit) {
  form.onsubmit = async event => {
    event.preventDefault();
    const errorBox = form.querySelector('.error');
    const button = form.querySelector('button');
    errorBox.textContent = '';
    button.disabled = true;
    try {
      await submit(Object.fromEntries(new FormData(form)));
    } catch (error) {
      errorBox.textContent = error.message;
      button.disabled = false;
    }
  };
}

function auth() {
  const next = params.get('next');
  const destination = next === 'cart' ? '/cart.html' : next === 'orders' ? '/orders.html' : '/';
  if (user) return location.replace(destination);
  if (destination !== '/') $('#switch').href += '?next=' + next;
  if (next === 'cart') $('#intro').textContent = 'Your cart is saved. Continue to checkout after signing in.';
  handleForm($('#auth-form'), async fields => {
    const account = await api(page, fields);
    const saved = readCart(account);
    for (const [id, count] of Object.entries(cart)) {
      saved[id] = Math.min(10, (saved[id] || 0) + count);
    }
    localStorage.setItem(key(account), JSON.stringify(saved));
    localStorage.removeItem(key(null));
    location.replace(destination);
  });
}

async function checkout() {
  const products = await api('products');
  function render() {
    const items = products.filter(p => cart[p.id]);
    if (!items.length) {
      $('#cart-page').innerHTML = empty('Your cart is empty', 'Add something from the shop to get started.');
      return;
    }
    $('#cart-items').innerHTML = items.map(p => `
      <article class="line" data-id="${p.id}">
        <a class="thumb" href="${productUrl(p.id)}">${photo(p)}</a>
        <div class="item-info">
          <h3><a href="${productUrl(p.id)}">${p.name}</a></h3>
          <p>${p.color} · ${money(p.price)} each</p>
          ${stepper(cart[p.id], p.name)}
        </div>
        <div class="amount"><strong>${money(p.price * cart[p.id])}</strong>
          <button class="remove" aria-label="Remove ${p.name}">Remove</button></div>
      </article>`).join('');
    const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0);
    $('#total').textContent = $('#subtotal').textContent = money(total);
    $('#signin').hidden = !!user;
    $('#order-form').hidden = !user;
  }
  $('#cart-items').onclick = event => {
    const button = event.target.closest('button');
    if (!button || $('#order-form button').disabled) return;
    const id = button.closest('.line').dataset.id;
    if (button.classList.contains('remove')) delete cart[id];
    else cart[id] += Number(button.dataset.change);
    updateCart();
    render();
  };
  handleForm($('#order-form'), async fields => {
    const items = Object.entries(cart).map(([id, quantity]) => ({ id: Number(id), quantity }));
    try {
      const order = await api('orders', { ...fields, items });
      cart = {};
      updateCart();
      sessionStorage.setItem('placed', String(order.id));
      location.replace('/orders.html');
    } catch (error) {
      if (error.status === 401) location.assign('/login.html?next=cart');
      else throw error;
    }
  });
  render();
}

async function historyPage() {
  if (!user) return location.replace('/login.html?next=orders');
  const orders = await api('orders');
  const placed = sessionStorage.getItem('placed');
  sessionStorage.removeItem('placed');
  if (orders.length && placed === String(orders[0].id)) {
    $('#history').innerHTML = `<p role="status" class="success">Order #${placed} placed successfully. This is a demo order.</p>`;
  }
  if (!orders.length) {
    $('#history').innerHTML = empty('No orders yet', 'Your orders will appear here after checkout.');
  }
  for (const order of orders) {
    const date = new Date(order.placed_at.replace(' ', 'T') + 'Z').toLocaleString('en-IN', {
      dateStyle: 'medium', timeStyle: 'short'
    });
    $('#history').insertAdjacentHTML('beforeend', `
      <article class="panel order">
        <div class="pair"><h3>Order #${order.id}</h3><strong>${money(order.total)}</strong></div>
        <p class="hint">Placed · ${date} · Cash on delivery</p>
        ${order.items.map(item => `
          <a href="${productUrl(item.id)}" class="order-item">
            ${photo(item)}<b>${item.name} × ${item.quantity}</b>
            <span>${money(item.quantity * item.price)}</span>
          </a>`).join('')}
        <p class="muted">Deliver to ${escapeText(order.address)} · ${escapeText(order.pin)}</p>
      </article>`);
  }
}

async function start() {
  user = await api('me');
  cart = readCart(user);
  renderHeader();
  const pages = { index: catalogue, product: detail, cart: checkout, login: auth, register: auth, orders: historyPage };
  await pages[page]();
}
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
start().catch(error => {
  $('main').innerHTML = empty('Unable to load this page', escapeText(error.message), '/', 'Back to shop');
});
