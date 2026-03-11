const express = require('express');
const { db, uuidv4 } = require('../data/store');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// GET /api/orders — user's orders
router.get('/', authenticateToken, (req, res) => {
  const orders = db.orders.filter(o => o.userId === req.user.id);
  res.json(orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// POST /api/orders — place order from cart
router.post('/', authenticateToken, (req, res) => {
  const { shippingAddress, paymentMethod = 'card' } = req.body;
  if (!shippingAddress) return res.status(400).json({ error: 'Shipping address is required.' });

  const cart = db.carts[req.user.id];
  if (!cart || cart.items.length === 0)
    return res.status(400).json({ error: 'Cart is empty.' });

  const orderItems = [];
  for (const item of cart.items) {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) continue;
    if (product.stock < item.quantity)
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: item.quantity,
      subtotal: parseFloat((product.price * item.quantity).toFixed(2))
    });
    product.stock -= item.quantity;
  }

  const subtotal = orderItems.reduce((s, i) => s + i.subtotal, 0);
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = parseFloat((subtotal + shipping + tax).toFixed(2));

  const order = {
    id: 'ORD-' + uuidv4().slice(0, 8).toUpperCase(),
    userId: req.user.id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    status: 'confirmed',
    subtotal: parseFloat(subtotal.toFixed(2)),
    shipping,
    tax,
    total,
    createdAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
  };

  db.orders.push(order);
  db.carts[req.user.id] = { items: [] };

  res.status(201).json(order);
});

// GET /api/orders/:id
router.get('/:id', authenticateToken, (req, res) => {
  const order = db.orders.find(o => o.id === req.params.id && o.userId === req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

module.exports = router;
