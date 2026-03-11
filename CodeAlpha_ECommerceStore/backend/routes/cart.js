const express = require('express');
const { db } = require('../data/store');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

const getCart = (userId) => {
  if (!db.carts[userId]) db.carts[userId] = { items: [] };
  return db.carts[userId];
};

// GET /api/cart
router.get('/', authenticateToken, (req, res) => {
  const cart = getCart(req.user.id);
  const enriched = cart.items.map(item => {
    const product = db.products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(i => i.product);
  const total = enriched.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  res.json({ items: enriched, total: parseFloat(total.toFixed(2)), count: enriched.reduce((s, i) => s + i.quantity, 0) });
});

// POST /api/cart — add item
router.post('/', authenticateToken, (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId is required.' });

  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock.' });

  const cart = getCart(req.user.id);
  const existing = cart.items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, product.stock);
  } else {
    cart.items.push({ productId, quantity });
  }
  res.json({ message: 'Added to cart', cart });
});

// PUT /api/cart/:productId — update quantity
router.put('/:productId', authenticateToken, (req, res) => {
  const { quantity } = req.body;
  const cart = getCart(req.user.id);
  const item = cart.items.find(i => i.productId === req.params.productId);
  if (!item) return res.status(404).json({ error: 'Item not in cart.' });

  if (quantity <= 0) {
    cart.items = cart.items.filter(i => i.productId !== req.params.productId);
  } else {
    item.quantity = quantity;
  }
  res.json({ message: 'Cart updated', cart });
});

// DELETE /api/cart/:productId
router.delete('/:productId', authenticateToken, (req, res) => {
  const cart = getCart(req.user.id);
  cart.items = cart.items.filter(i => i.productId !== req.params.productId);
  res.json({ message: 'Item removed', cart });
});

// DELETE /api/cart — clear cart
router.delete('/', authenticateToken, (req, res) => {
  db.carts[req.user.id] = { items: [] };
  res.json({ message: 'Cart cleared' });
});

module.exports = router;
