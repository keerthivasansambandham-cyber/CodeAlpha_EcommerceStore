const express = require('express');
const { db } = require('../data/store');
const router = express.Router();

// GET /api/products — list all with optional filter/search
router.get('/', (req, res) => {
  let products = [...db.products];
  const { category, search, sort, featured } = req.query;

  if (category && category !== 'All') {
    products = products.filter(p => p.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q))
    );
  }
  if (featured === 'true') {
    products = products.filter(p => p.featured);
  }
  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
  else if (sort === 'newest') products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const categories = ['All', ...new Set(db.products.map(p => p.category))];
  res.json({ products, categories, total: products.length });
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
});

module.exports = router;
