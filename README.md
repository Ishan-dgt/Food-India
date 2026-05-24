# 🍕 Food India - Full Stack Food Delivery Platform

A production-ready food delivery platform inspired by Swiggy and Zomato, built with React.js, Node.js, Express, and MongoDB.

![Food India](https://img.shields.io/badge/Food-India-FF6B35?style=for-the-badge&logo=food&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-6+-47A248?style=flat-square&logo=mongodb)

---

## 🚀 Features

### Customer
- 🔍 Search restaurants & food items
- 🛒 Cart management (multi-item, quantity control)
- 📍 Multiple saved addresses
- 💳 Multiple payment methods (UPI, Card, COD, Wallet)
- 🎟️ Coupon & offers system
- 📦 Real-time order tracking with Socket.io
- ⭐ Order ratings & reviews
- 💰 In-app wallet system
- ❤️ Favorites / wishlist

### Restaurant Owner
- 🏪 Restaurant registration & profile
- 🍽️ Full menu management (Add/Edit/Delete/Toggle)
- 📊 Orders dashboard with live updates
- 📈 Revenue analytics & charts
- 🔔 Real-time order notifications

### Admin
- 📊 Full platform analytics dashboard
- 👥 User management (ban/unban)
- 🏪 Restaurant approval system
- 📦 Order oversight
- 🎟️ Coupon management
- 📈 Revenue & KPI charts

### Delivery Partner
- 🛵 Go online/offline toggle
- 📦 Assigned delivery management
- 🗺️ Navigation integration
- 💰 Earnings tracker

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, Redux Toolkit |
| Backend | Node.js, Express.js, REST API |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Realtime | Socket.io |
| Charts | Recharts |
| Payments | Razorpay integration |
| Email | Nodemailer |

---

## 📁 Project Structure

```
food-india/
├── frontend/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/               # Axios instance
│   │   ├── components/        # Reusable UI components
│   │   │   └── common/        # Navbar, Footer, Cards, etc.
│   │   ├── pages/             # Page components
│   │   │   ├── public/        # Home, Restaurants, Search...
│   │   │   ├── auth/          # Login, Register, Reset...
│   │   │   ├── customer/      # Dashboard, Orders, Cart...
│   │   │   ├── restaurant/    # Owner dashboard, Menu...
│   │   │   ├── admin/         # Admin panel pages
│   │   │   └── delivery/      # Delivery partner dashboard
│   │   ├── store/             # Redux store + slices
│   │   └── index.css          # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── backend/                   # Node.js + Express backend
    ├── controllers/           # Route handlers
    ├── models/                # Mongoose schemas
    ├── routes/                # Express routers
    ├── middleware/            # Auth, error handling
    ├── utils/                 # Email, Socket.io, Seed
    └── server.js              # Entry point
```

---

## 🔧 Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-username/food-india.git
cd food-india

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your values (MongoDB URI, JWT secret, etc.)
```

### 3. Seed Database (Optional)

```bash
cd backend
npm run seed
```

This creates demo accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@foodindia.com | Admin@123 |
| Restaurant | restaurant@foodindia.com | Restaurant@123 |
| Customer | customer@foodindia.com | Customer@123 |
| Delivery | delivery@foodindia.com | Delivery@123 |

### 4. Start Development Servers

```bash
# Terminal 1: Backend (port 5000)
cd backend
npm run dev

# Terminal 2: Frontend (port 5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🌍 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy the dist/ folder to Vercel
```

### Backend (Render / Railway)
1. Push backend to GitHub
2. Create new Web Service on Render
3. Set environment variables
4. Deploy

### Environment Variables (Backend)

```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_very_long_random_secret
JWT_EXPIRE=30d
FRONTEND_URL=https://your-frontend.vercel.app

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_EMAIL=your@gmail.com
SMTP_PASSWORD=your_app_password

# Razorpay (optional)
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/restaurants | List restaurants |
| GET | /api/restaurants/:id | Restaurant details + menu |
| POST | /api/orders | Place order |
| GET | /api/orders/my-orders | My orders |
| PUT | /api/orders/:id/status | Update order status |
| POST | /api/payments/validate-coupon | Validate coupon |
| GET | /api/admin/dashboard | Admin stats |
| GET | /api/coupons | Active coupons |

---

## 🎨 Design System

- **Primary Color:** #FF6B35 (Orange)
- **Dark Mode:** Fully supported
- **Typography:** Poppins
- **Animations:** Framer Motion
- **Components:** Glassmorphism cards, 3D hover effects, Skeleton loaders

---

## 🔐 Security Features

- JWT Authentication with HTTP-only cookies
- Password hashing with bcryptjs (12 rounds)
- Rate limiting on auth routes
- Helmet.js security headers
- XSS protection
- Input validation
- Role-based access control

---

## 📱 Pages

**Public:** Home, Restaurants, Restaurant Detail, Search, Offers, About, Contact, Blog

**Auth:** Login, Register, Forgot Password, Reset Password, Verify Email

**Customer:** Dashboard, Orders, Order Detail (live tracking), Cart, Checkout, Wallet, Coupons, Wishlist, Profile

**Restaurant:** Dashboard, Menu Management, Order Management, Analytics, Settings

**Admin:** Dashboard, Users, Restaurants (approval), Orders, Analytics, Coupons

**Delivery:** Dashboard (live order management)

---

## 📄 License

MIT License — feel free to use this project for learning and building.

---

## 🙏 Credits

Built with ❤️ using React, Node.js, and MongoDB.
Inspired by Swiggy & Zomato.
