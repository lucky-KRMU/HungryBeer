# 🍺 HungryBeer - Full MERN Stack Platform [(Live Link)]('https://hungry-beer.vercel.app')

**HungryBeer** is a full-stack MERN (MongoDB, Express, React, Node.js) platform built with **MVC (Model-View-Controller)** architecture in the backend and a responsive **Yellow, Black & Red** themed React frontend (with Dark, Light, and Valentine themes) celebrating craft brews, microbreweries, and gourmet pub food alongside classic delivery favorites.

---

## ✨ Key Features

- **All-Device Responsive UI**: Mobile-first layouts across the feed, navigation bar, hero banner, filter bar, restaurant menu & table booking modal, cart drawer, auth views, and seller dashboard (including adaptive card/table views for reservations on mobile vs. desktop).
- **MongoDB Atlas Cloud Database**: Full end-to-end persistence for users, restaurants, menus, orders, table bookings, and reviews via Mongoose and MongoDB Atlas (`backend/.env`).
- **Live Order Tracker & Order History**:
  - **Customer Portal (`CustomerOrdersModal.jsx`)**: Real-time 5-step order tracker (`Placed` → `Accepted` → `Preparing` → `Out for Delivery` → `Delivered`) that auto-updates from the seller's actions, plus an **Order History** tab with status filters (`All`, `Delivered`, `Cancelled`).
  - **Seller Portal (`SellerDashboard.jsx`)**: Interactive **Live Kitchen Orders** tab (`Accept`, `Start Prep`, `Dispatch`, `Mark Completed`) and a dedicated **Order History** tab (`Delivered` / `Cancelled` with **Reopen Order**), plus live revenue & order analytics.
- **Dynamic Restaurant & Delicacy Onboarding**: Newly registered restaurant partners automatically receive starter delicacies, sample orders, and table reservations in MongoDB and appear immediately on the buyer home feed.
- **Authenticated Cart Checkout & Table Booking**: Guests can browse restaurants and add items to their cart, while placing an order or reserving a table requires logging in or signing up first (preserving cart items across sign-in).
- **Theme Switcher**: Supports `dark`, `light`, and `valentine` visual themes persisted in `localStorage`.

---

## 🏛️ System Architecture (MERN + MVC)

```
HungryBeer/
├── backend/                       # Dedicated Node.js & Express MVC Backend
│   ├── config/                    # Database connection (Mongoose)
│   │   └── db.js
│   ├── models/                    # M (Models) in MVC
│   │   ├── User.js                # Buyer / Seller / Admin with JWT & bcrypt
│   │   ├── Restaurant.js          # Brewery / Restaurant profile & settings
│   │   ├── MenuItem.js            # Craft beers, growlers, food dishes
│   │   ├── Order.js               # Orders with live tracking status
│   │   ├── TableBooking.js        # Brewery dine-in table reservations
│   │   └── Review.js              # Ratings and customer reviews
│   ├── controllers/               # C (Controllers) in MVC
│   │   ├── authController.js      # Register, Login, Profile
│   │   ├── buyer/                 # Buyer controllers
│   │   │   ├── restaurantController.js
│   │   │   ├── orderController.js
│   │   │   ├── tableController.js
│   │   │   └── reviewController.js
│   │   └── seller/                # Seller controllers
│   │       ├── restaurantController.js
│   │       ├── menuController.js
│   │       ├── orderController.js
│   │       ├── tableController.js
│   │       └── analyticsController.js
│   ├── routes/                    # API Route declarations
│   │   ├── authRoutes.js          # /api/auth/*
│   │   ├── buyerRoutes.js         # /api/buyer/*
│   │   └── sellerRoutes.js        # /api/seller/*
│   ├── middleware/                # JWT Auth & Error Handling
│   │   ├── authMiddleware.js      # Bearer token verification & Role access
│   │   └── errorHandler.js        # Mongoose & API error formatter
│   ├── data/                      # Database seed script
│   │   └── seedData.js
│   ├── utils/                     # Starter data seeding for new sellers
│   │   └── seedSellerStarterData.js
│   ├── .env                       # MongoDB Atlas URI, JWT & server config
│   ├── server.js                  # Express application entry point (Port 5001)
│   └── package.json
│
├── src/                           # React Frontend (Vite + Tailwind CSS)
│   ├── components/                # Modular UI components (Navbar, CartDrawer, CustomerOrdersModal, etc.)
│   ├── pages/                     # Dedicated views
│   │   ├── AuthPage.jsx           # Dedicated Login & Sign-up page
│   │   └── SellerDashboard.jsx    # Dedicated Seller Partner & Taproom portal
│   ├── services/
│   │   └── api.js                 # API client with JWT support
│   └── data/
│       └── mockData.js
```

---

## 🚀 Running the MERN Stack

### 1. Configure Environment (`backend/.env`)
Ensure `backend/.env` contains your MongoDB Atlas (or local MongoDB) connection string and JWT settings:
```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/hungrybeer?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
```
*(Optional for deployed frontends: set `VITE_API_URL` in the root `.env` to point to your hosted backend API URL; defaults to `http://localhost:5001/api`.)*

### 2. Start the Backend API (Port 5001)
```bash
cd backend
npm install
node server.js
```

### 3. Seed Database (Optional)
```bash
cd backend
npm run seed
```

### 4. Start the Frontend (Port 5173)
```bash
npm install
npm run dev
```

---

## 🔌 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user as `buyer` or `seller` |
| `POST` | `/api/auth/login` | Public | Authenticate user & get signed JWT token |
| `GET` | `/api/auth/me` | Private | Get currently authenticated profile |
| `PUT` | `/api/auth/profile` | Private | Update name, phone, or delivery address |

---

### 🛒 Buyer APIs (`/api/buyer`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/buyer/restaurants` | Public | Search, filter (beer on tap, veg, happy hours, express), and sort |
| `GET` | `/api/buyer/restaurants/:id` | Public | Get brewery profile + full menu grouped by category |
| `POST` | `/api/buyer/orders` | Buyer | Place order with coupon discount & delivery notes |
| `GET` | `/api/buyer/orders` | Buyer | View user's order history |
| `GET` | `/api/buyer/orders/:id` | Buyer | Get live order status & delivery rider tracking |
| `PUT` | `/api/buyer/orders/:id/cancel` | Buyer | Cancel order if still in `Placed` status |
| `POST` | `/api/buyer/tables` | Buyer | Reserve a brewery table with party size & time slot |
| `GET` | `/api/buyer/tables` | Buyer | View user's table reservations |
| `POST` | `/api/buyer/reviews` | Buyer | Submit a rating & review for a restaurant |

---

### 🍻 Seller APIs (`/api/seller`)
*(Protected with JWT + role `seller` or `admin`)*

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/seller/restaurant` | Get seller's registered brewery / restaurant profile |
| `POST` | `/api/seller/restaurant` | Create or update restaurant info, cuisines, timings, address |
| `PUT` | `/api/seller/restaurant/toggle-status` | Toggle restaurant OPEN / CLOSED for orders |
| `GET` | `/api/seller/menu` | List all menu items for seller's kitchen |
| `POST` | `/api/seller/menu` | Add a new craft beer, growler, or dish |
| `PUT` | `/api/seller/menu/:id` | Update menu item details or price |
| `DELETE` | `/api/seller/menu/:id` | Delete a menu item |
| `PUT` | `/api/seller/menu/:id/toggle-stock` | Toggle item In Stock / Sold Out |
| `GET` | `/api/seller/orders` | View incoming orders (filter by status) |
| `PUT` | `/api/seller/orders/:id/status` | Update status: `Accepted` → `Preparing` → `Out for Delivery` → `Delivered` |
| `GET` | `/api/seller/tables` | View taproom table reservations |
| `PUT` | `/api/seller/tables/:id/status` | Confirm or complete table reservations |
| `GET` | `/api/seller/analytics` | Total sales revenue, orders count, table metrics, and top items |
