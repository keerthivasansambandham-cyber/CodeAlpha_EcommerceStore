// ── NOVA E-Commerce App ──
const API = '/api';
let state = {
  user: null,
  token: null,
  cart: { items: [], total: 0, count: 0 },
  products: [],
  categories: [],
  activeCategory: 'All',
  searchQuery: '',
  sortBy: ''
};

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  loadAuthFromStorage();
  fetchProducts();
  bindNavEvents();
  bindFilterEvents();
});

function loadAuthFromStorage() {
  const token = localStorage.getItem('nova_token');
  const user = JSON.parse(localStorage.getItem('nova_user') || 'null');
  if (token && user) {
    state.token = token;
    state.user = user;
    updateAuthUI();
    fetchCart();
  }
}

// ── API HELPERS ──
async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ── PRODUCTS ──
async function fetchProducts() {
  try {
    const params = new URLSearchParams();
    if (state.activeCategory !== 'All') params.set('category', state.activeCategory);
    if (state.searchQuery) params.set('search', state.searchQuery);
    if (state.sortBy) params.set('sort', state.sortBy);

    const data = await apiFetch(`/products?${params}`);
    state.products = data.products;
    state.categories = data.categories;
    renderCategories();
    renderProducts();
  } catch (e) {
    showToast('Failed to load products', 'error');
  }
}

function renderCategories() {
  const tabs = document.getElementById('categoryTabs');
  tabs.innerHTML = state.categories.map(cat =>
    `<button class="tab ${cat === state.activeCategory ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
  ).join('');
  tabs.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.cat;
      fetchProducts();
    });
  });
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!state.products.length) {
    grid.innerHTML = `<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg><p>No products found</p></div>`;
    return;
  }

  grid.innerHTML = state.products.map((p, i) => {
    const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
    return `
    <div class="product-card" onclick="openProductModal('${p.id}')" style="animation-delay:${i * 0.06}s">
      <div class="product-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        ${discount > 0 ? `<span class="product-badge">-${discount}%</span>` : ''}
        <button class="product-add-btn" onclick="addToCart(event,'${p.id}')">+ Add to Cart</button>
      </div>
      <div class="product-info">
        <div class="product-cat">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))}</span>
          <span class="review-count">${p.rating} (${p.reviews})</span>
        </div>
        <div class="product-pricing">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          ${p.originalPrice ? `<span class="product-original">$${p.originalPrice.toFixed(2)}</span>` : ''}
          ${discount > 0 ? `<span class="product-discount">Save ${discount}%</span>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

// ── PRODUCT DETAIL MODAL ──
async function openProductModal(id) {
  try {
    const p = await apiFetch(`/products/${id}`);
    const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
    document.getElementById('productModalContent').innerHTML = `
      <div class="product-detail">
        <div class="product-detail-img"><img src="${p.image}" alt="${p.name}" /></div>
        <div class="product-detail-info">
          <div class="detail-cat">${p.category}</div>
          <div class="detail-name">${p.name}</div>
          <div class="product-rating">
            <span class="stars">${'★'.repeat(Math.floor(p.rating))}</span>
            <span class="review-count">${p.rating} · ${p.reviews} reviews</span>
          </div>
          <p class="detail-desc">${p.description}</p>
          <div class="detail-pricing">
            <span class="detail-price">$${p.price.toFixed(2)}</span>
            ${p.originalPrice ? `<span class="detail-original">$${p.originalPrice.toFixed(2)}</span>` : ''}
            ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ''}
          </div>
          <div class="detail-stock">✓ ${p.stock} in stock</div>
          <div class="detail-actions">
            <div class="qty-control">
              <button class="qty-btn" onclick="changeQty(-1)">−</button>
              <span class="qty-val" id="detailQty">1</span>
              <button class="qty-btn" onclick="changeQty(1)">+</button>
            </div>
            <button class="btn btn-primary" style="flex:1;justify-content:center" onclick="addToCartWithQty('${p.id}', ${p.stock})">
              Add to Cart
            </button>
          </div>
        </div>
      </div>`;
    openModal('productModal');
  } catch(e) {
    showToast('Failed to load product', 'error');
  }
}

function changeQty(delta) {
  const el = document.getElementById('detailQty');
  const val = Math.max(1, parseInt(el.textContent) + delta);
  el.textContent = val;
}

async function addToCartWithQty(productId, maxStock) {
  const qty = parseInt(document.getElementById('detailQty').textContent);
  await doAddToCart(productId, qty);
  closeModal('productModal');
}

async function addToCart(e, productId) {
  e.stopPropagation();
  await doAddToCart(productId, 1);
}

async function doAddToCart(productId, quantity) {
  if (!state.user) {
    showAuthModal();
    return;
  }
  try {
    await apiFetch('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
    await fetchCart();
    showToast('Added to cart!', 'success');
    animateCartBtn();
  } catch(e) {
    showToast(e.message, 'error');
  }
}

// ── CART ──
async function fetchCart() {
  if (!state.user) return;
  try {
    state.cart = await apiFetch('/cart');
    updateCartCount();
  } catch(e) {}
}

function updateCartCount() {
  document.getElementById('cartCount').textContent = state.cart.count || 0;
}

function animateCartBtn() {
  const btn = document.getElementById('cartBtn');
  btn.style.transform = 'scale(1.2)';
  setTimeout(() => btn.style.transform = '', 200);
}

function renderCart() {
  const content = document.getElementById('cartContent');
  if (!state.cart.items || !state.cart.items.length) {
    content.innerHTML = `
      <div class="cart-empty">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        <p style="font-size:17px;font-weight:600;margin-bottom:6px">Your cart is empty</p>
        <p style="font-size:14px">Add some products to get started!</p>
        <button class="btn btn-primary" style="margin-top:20px" onclick="closeModal('cartModal')">Continue Shopping</button>
      </div>`;
    return;
  }

  const itemsHTML = state.cart.items.map(item => `
    <div class="cart-item">
      <div class="cart-item-img"><img src="${item.product.image}" alt="${item.product.name}" /></div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.product.name}</div>
        <div class="cart-item-price">$${(item.product.price * item.quantity).toFixed(2)}</div>
        <div class="cart-item-qty">
          <button class="qty-mini-btn" onclick="updateCartItem('${item.productId}', ${item.quantity - 1})">−</button>
          <span>${item.quantity}</span>
          <button class="qty-mini-btn" onclick="updateCartItem('${item.productId}', ${item.quantity + 1})">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeCartItem('${item.productId}')" title="Remove">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6l-1 14H6L5 6M9 6V4h6v2"/></svg>
      </button>
    </div>`).join('');

  const shipping = state.cart.total > 100 ? 0 : 9.99;
  content.innerHTML = `
    <div class="cart-items">${itemsHTML}</div>
    <div class="cart-summary">
      <div class="cart-total-row">
        <span class="cart-total-label">Total ${state.cart.count} items</span>
        <span class="cart-total-val">$${state.cart.total.toFixed(2)}</span>
      </div>
      <p style="font-size:12px;color:var(--text3);margin-bottom:16px">${shipping === 0 ? '✓ Free shipping included' : `+$${shipping.toFixed(2)} shipping`}</p>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:14px" onclick="openCheckout()">
        Proceed to Checkout →
      </button>
    </div>`;
}

async function updateCartItem(productId, qty) {
  try {
    await apiFetch(`/cart/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity: qty }) });
    await fetchCart();
    renderCart();
  } catch(e) { showToast(e.message, 'error'); }
}

async function removeCartItem(productId) {
  try {
    await apiFetch(`/cart/${productId}`, { method: 'DELETE' });
    await fetchCart();
    renderCart();
    showToast('Item removed', 'success');
  } catch(e) { showToast(e.message, 'error'); }
}

// ── CHECKOUT ──
function openCheckout() {
  closeModal('cartModal');
  if (!state.user) { showAuthModal(); return; }

  const shipping = state.cart.total > 100 ? 0 : 9.99;
  const tax = state.cart.total * 0.08;
  const total = state.cart.total + shipping + tax;

  document.getElementById('checkoutContent').innerHTML = `
    <div class="checkout-title">Checkout</div>
    <div class="checkout-summary">
      <div class="checkout-summary-title">Order Summary</div>
      ${state.cart.items.map(i => `
        <div class="checkout-item">
          <span>${i.product.name} × ${i.quantity}</span>
          <span>$${(i.product.price * i.quantity).toFixed(2)}</span>
        </div>`).join('')}
      <hr class="checkout-divider" />
      <div class="checkout-item"><span>Subtotal</span><span>$${state.cart.total.toFixed(2)}</span></div>
      <div class="checkout-item"><span>Shipping</span><span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span></div>
      <div class="checkout-item"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
      <hr class="checkout-divider" />
      <div class="checkout-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
    </div>
    <div class="form-group">
      <label>Full Name</label>
      <input class="form-input" id="shipName" placeholder="John Doe" value="${state.user.name}" />
    </div>
    <div class="form-group">
      <label>Street Address</label>
      <input class="form-input" id="shipStreet" placeholder="123 Main Street" />
    </div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label>City</label>
        <input class="form-input" id="shipCity" placeholder="New York" />
      </div>
      <div>
        <label>ZIP Code</label>
        <input class="form-input" id="shipZip" placeholder="10001" />
      </div>
    </div>
    <div class="form-group">
      <label>Payment Method</label>
      <select class="form-input" id="payMethod">
        <option value="card">💳 Credit / Debit Card</option>
        <option value="paypal">🅿️ PayPal</option>
        <option value="cod">📦 Cash on Delivery</option>
      </select>
    </div>
    <div id="checkoutError" class="form-error"></div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;padding:14px;margin-top:8px" onclick="placeOrder()">
      Place Order →
    </button>`;
  openModal('checkoutModal');
}

async function placeOrder() {
  const name = document.getElementById('shipName').value.trim();
  const street = document.getElementById('shipStreet').value.trim();
  const city = document.getElementById('shipCity').value.trim();
  const zip = document.getElementById('shipZip').value.trim();
  const errEl = document.getElementById('checkoutError');

  if (!name || !street || !city || !zip) {
    errEl.textContent = 'Please fill in all shipping fields.';
    return;
  }
  errEl.textContent = '';

  try {
    const order = await apiFetch('/orders', {
      method: 'POST',
      body: JSON.stringify({
        shippingAddress: { name, street, city, zip },
        paymentMethod: document.getElementById('payMethod').value
      })
    });
    await fetchCart();
    document.getElementById('checkoutContent').innerHTML = `
      <div class="order-success">
        <div class="order-success-icon">🎉</div>
        <h3>Order Confirmed!</h3>
        <p class="order-id">Order ID: ${order.id}</p>
        <p style="color:var(--text2);margin:16px 0;font-size:15px">
          Thank you for your purchase! Your order will be delivered by<br>
          <strong>${new Date(order.estimatedDelivery).toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'})}</strong>
        </p>
        <div style="background:var(--surface);border-radius:12px;padding:20px;margin:20px 0;text-align:left">
          ${order.items.map(i => `<div class="checkout-item"><span>${i.name} × ${i.quantity}</span><span>$${i.subtotal.toFixed(2)}</span></div>`).join('')}
          <hr class="checkout-divider"/>
          <div class="checkout-total"><span>Total Paid</span><span>$${order.total.toFixed(2)}</span></div>
        </div>
        <button class="btn btn-primary" onclick="closeModal('checkoutModal')">Continue Shopping</button>
      </div>`;
    showToast('Order placed successfully! 🎉', 'success');
  } catch(e) {
    document.getElementById('checkoutError').textContent = e.message;
  }
}

// ── AUTH ──
function showAuthModal(mode = 'login') {
  renderAuthForm(mode);
  openModal('authModal');
}

function renderAuthForm(mode) {
  const isLogin = mode === 'login';
  document.getElementById('authContent').innerHTML = `
    <div class="auth-title">${isLogin ? 'Welcome back' : 'Create account'}</div>
    <p class="auth-sub">${isLogin ? 'Sign in to your NOVA account' : 'Join NOVA for exclusive deals'}</p>
    ${!isLogin ? `<div class="form-group"><label>Full Name</label><input class="form-input" id="authName" placeholder="Your name" /></div>` : ''}
    <div class="form-group"><label>Email</label><input class="form-input" id="authEmail" placeholder="you@example.com" type="email" /></div>
    <div class="form-group"><label>Password</label><input class="form-input" id="authPassword" placeholder="••••••••" type="password" /></div>
    <div id="authError" class="form-error"></div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;padding:14px;margin-top:8px" onclick="submitAuth('${mode}')">
      ${isLogin ? 'Sign In' : 'Create Account'}
    </button>
    ${isLogin ? `<p style="font-size:13px;color:var(--text3);text-align:center;margin-top:12px">Demo: demo@example.com / password123</p>` : ''}
    <div class="auth-switch">
      ${isLogin ? `Don't have an account? <a onclick="renderAuthForm('register')">Sign Up</a>` : `Already have an account? <a onclick="renderAuthForm('login')">Sign In</a>`}
    </div>`;

  // Enter key support
  setTimeout(() => {
    document.getElementById('authPassword').addEventListener('keydown', e => {
      if (e.key === 'Enter') submitAuth(mode);
    });
  }, 50);
}

async function submitAuth(mode) {
  const errEl = document.getElementById('authError');
  errEl.textContent = '';
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const name = mode === 'register' ? document.getElementById('authName')?.value.trim() : undefined;

  try {
    const path = mode === 'login' ? '/auth/login' : '/auth/register';
    const body = mode === 'login' ? { email, password } : { name, email, password };
    const data = await apiFetch(path, { method: 'POST', body: JSON.stringify(body) });

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('nova_token', data.token);
    localStorage.setItem('nova_user', JSON.stringify(data.user));

    closeModal('authModal');
    updateAuthUI();
    fetchCart();
    showToast(`Welcome, ${data.user.name}! 👋`, 'success');
  } catch(e) {
    errEl.textContent = e.message;
  }
}

function updateAuthUI() {
  const authArea = document.getElementById('authArea');
  const userArea = document.getElementById('userArea');
  const userName = document.getElementById('userName');
  const ordersLink = document.getElementById('ordersNavLink');

  if (state.user) {
    authArea.style.display = 'none';
    userArea.style.display = 'flex';
    userArea.style.alignItems = 'center';
    userArea.style.gap = '12px';
    userName.textContent = `Hi, ${state.user.name.split(' ')[0]}`;
    if (ordersLink) ordersLink.style.display = 'block';
  } else {
    authArea.style.display = 'flex';
    userArea.style.display = 'none';
    if (ordersLink) ordersLink.style.display = 'none';
  }
}

function logout() {
  state.token = null;
  state.user = null;
  state.cart = { items: [], total: 0, count: 0 };
  localStorage.removeItem('nova_token');
  localStorage.removeItem('nova_user');
  updateAuthUI();
  updateCartCount();
  showToast('Logged out successfully', 'success');
}

// ── MODAL HELPERS ──
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ── TOAST ──
let toastTimer;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── NAV EVENTS ──
function bindNavEvents() {
  document.getElementById('cartBtn').addEventListener('click', () => {
    if (!state.user) { showAuthModal(); return; }
    renderCart();
    openModal('cartModal');
  });
  document.getElementById('loginBtn').addEventListener('click', () => showAuthModal('login'));
  document.getElementById('registerBtn').addEventListener('click', () => showAuthModal('register'));
  document.getElementById('logoutBtn').addEventListener('click', logout);
}

// ── FILTER EVENTS ──
let searchDebounce;
function bindFilterEvents() {
  document.getElementById('searchInput').addEventListener('input', e => {
    clearTimeout(searchDebounce);
    state.searchQuery = e.target.value;
    searchDebounce = setTimeout(fetchProducts, 350);
  });
  document.getElementById('sortSelect').addEventListener('change', e => {
    state.sortBy = e.target.value;
    fetchProducts();
  });
}
