# 🛒 NOVA — E-Commerce Store
### CodeAlpha Full Stack Internship — Task 1

A complete full-stack e-commerce application built with **Node.js + Express** (backend) and **vanilla HTML/CSS/JS** (frontend).

---

## 📁 Project Structure

```
CodeAlpha_ECommerceStore/
├── backend/
│   ├── data/
│   │   └── store.js          # In-memory database (products, users, orders)
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Register, Login, Get Me
│   │   ├── products.js       # List & filter products
│   │   ├── cart.js           # Cart CRUD operations
│   │   └── orders.js         # Place & view orders
│   ├── server.js             # Express app entry point
│   └── package.json
│
└── frontend/
    ├── css/
    │   └── style.css         # Full design system
    ├── js/
    │   └── app.js            # Frontend logic (SPA-style)
    └── index.html            # Main page
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ installed

### Installation & Run

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

Open your browser at: **http://localhost:5000**

---

## 🔑 Demo Credentials

| Email | Password |
|-------|----------|
| demo@example.com | password123 |

Or **register a new account** directly on the site.

---

## ✅ Features Implemented

### Frontend
- 🎨 Modern dark-theme UI with gold accent design
- 📱 Fully responsive (mobile, tablet, desktop)
- 🔍 Real-time product search
- 🏷️ Category filtering tabs
- ↕️ Sort by price & rating
- 🛍️ Product grid with hover animations
- 📋 Product detail modal
- 🛒 Live shopping cart with quantity controls
- ✅ Checkout flow with address form
- 📦 Order confirmation screen
- 🔔 Toast notifications
- 🔐 Login / Register modal

### Backend API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/products | No | List/filter products |
| GET | /api/products/:id | No | Product detail |
| GET | /api/cart | Yes | Get user's cart |
| POST | /api/cart | Yes | Add to cart |
| PUT | /api/cart/:id | Yes | Update quantity |
| DELETE | /api/cart/:id | Yes | Remove item |
| GET | /api/orders | Yes | User's orders |
| POST | /api/orders | Yes | Place order |
| GET | /api/orders/:id | Yes | Order detail |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Database | In-memory (can swap for MongoDB/PostgreSQL) |

---

## 🔄 Upgrading to a Real Database

Replace `backend/data/store.js` with a MongoDB/PostgreSQL integration:

```bash
npm install mongoose
# or
npm install pg
```

---

## 📤 Submission Info

- **GitHub Repo Name:** `CodeAlpha_ECommerceStore`
- **Task:** Full Stack Development — Task 1
- **Internship:** CodeAlpha

---

*Built with ❤️ for CodeAlpha Internship Program*
