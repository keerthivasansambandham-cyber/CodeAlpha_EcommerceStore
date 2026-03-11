// In-memory data store (replace with MongoDB/PostgreSQL in production)
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const db = {
  users: [
    {
      id: 'user-1',
      name: 'Demo User',
      email: 'demo@example.com',
      password: bcrypt.hashSync('password123', 10),
      createdAt: new Date().toISOString()
    }
  ],
  products: [
    {
      id: 'prod-1',
      name: 'Wireless Noise-Cancelling Headphones',
      price: 299.99,
      originalPrice: 399.99,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
      description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and studio-quality sound. Perfect for music lovers and remote workers.',
      stock: 45,
      rating: 4.8,
      reviews: 234,
      featured: true,
      tags: ['wireless', 'audio', 'noise-cancelling']
    },
    {
      id: 'prod-2',
      name: 'Mechanical Keyboard Pro',
      price: 149.99,
      originalPrice: 199.99,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
      description: 'Tactile mechanical keyboard with RGB backlighting, Cherry MX switches, and aluminum frame. Built for productivity and gaming.',
      stock: 28,
      rating: 4.7,
      reviews: 189,
      featured: true,
      tags: ['keyboard', 'mechanical', 'rgb']
    },
    {
      id: 'prod-3',
      name: 'Minimalist Leather Watch',
      price: 189.99,
      originalPrice: 249.99,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
      description: 'Handcrafted genuine leather watch with sapphire crystal glass and Japanese quartz movement. Timeless elegance for every occasion.',
      stock: 15,
      rating: 4.9,
      reviews: 412,
      featured: true,
      tags: ['watch', 'leather', 'minimalist']
    },
    {
      id: 'prod-4',
      name: 'Smart Fitness Tracker',
      price: 79.99,
      originalPrice: 99.99,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&q=80',
      description: 'Advanced fitness tracker with heart rate monitoring, GPS, sleep tracking, and 7-day battery. Water resistant up to 50m.',
      stock: 62,
      rating: 4.5,
      reviews: 876,
      featured: false,
      tags: ['fitness', 'tracker', 'health']
    },
    {
      id: 'prod-5',
      name: 'Ceramic Pour-Over Coffee Set',
      price: 59.99,
      originalPrice: 79.99,
      category: 'Home & Kitchen',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&q=80',
      description: 'Hand-thrown ceramic pour-over set including dripper, carafe, and two mugs. Makes the perfect cup every time.',
      stock: 33,
      rating: 4.6,
      reviews: 156,
      featured: false,
      tags: ['coffee', 'ceramic', 'kitchen']
    },
    {
      id: 'prod-6',
      name: 'Ultralight Backpack 30L',
      price: 119.99,
      originalPrice: 159.99,
      category: 'Outdoors',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80',
      description: 'Featherlight 30L backpack built for adventure. Water-resistant ripstop nylon, ergonomic frame, and 18 organizational pockets.',
      stock: 24,
      rating: 4.7,
      reviews: 298,
      featured: true,
      tags: ['backpack', 'travel', 'hiking']
    },
    {
      id: 'prod-7',
      name: 'Succulent Plant Collection',
      price: 34.99,
      originalPrice: 44.99,
      category: 'Home & Kitchen',
      image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&q=80',
      description: 'Curated set of 6 rare succulent varieties in handmade terracotta pots. Low maintenance and perfect for any desk or shelf.',
      stock: 50,
      rating: 4.8,
      reviews: 203,
      featured: false,
      tags: ['plants', 'succulent', 'decor']
    },
    {
      id: 'prod-8',
      name: 'Portable Bluetooth Speaker',
      price: 89.99,
      originalPrice: 119.99,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80',
      description: '360° surround sound in a compact waterproof design. 12-hour battery, built-in microphone, and instant pairing.',
      stock: 41,
      rating: 4.6,
      reviews: 531,
      featured: false,
      tags: ['speaker', 'bluetooth', 'portable']
    }
  ],
  orders: [],
  carts: {}
};

module.exports = { db, uuidv4 };
