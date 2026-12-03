# QuikBUY - E-Commerce Application

A full-stack e-commerce platform built with React (frontend) and Node.js/Express (backend), featuring user authentication, product management, shopping cart, orders, and Razorpay payment integration.

## Tech Stack

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

### Backend
- **Node.js** - Runtime
- **Express 5** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Razorpay** - Payment processing
- **CORS** - Cross-origin requests

## Project Structure

```
quikBUY/
├── backend/
│   ├── app.js                 # Express server entry point
│   ├── package.json
│   ├── .env                   # Environment variables (not committed)
│   ├── middleware/
│   │   ├── adminOnly.js       # Admin authorization
│   │   └── middleauth.js      # JWT authentication
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Orders.js
│   │   ├── Product.js
│   │   └── User.js
│   └── routes/
│       ├── auth.js
│       ├── cart.js
│       ├── orders.js
│       ├── payment.js
│       └── products.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── Admin/
│   │   │   ├── auth/
│   │   │   └── User/
│   │   └── services/
│   │       ├── api.js         # Axios instance with auth
│   │       └── user.js        # User utility functions
│   └── dist/                  # Production build
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (for database)
- Razorpay account (for payments)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the following variables:
```env
MONGO_URI=your_mongodb_connection_string
SUPER_SECRET=your_jwt_secret_key
TEST_KEY=your_razorpay_key_id
TEST_SECRET=your_razorpay_key_secret
CLIENT_URL=http://localhost:5173
PORT=5000
```

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file:
```env
VITE_API_URL=http://localhost:5000/
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Running Both Locally

Open two terminals:

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## Building for Production

### Frontend Build
```bash
cd frontend
npm run build
```

This creates an optimized production build in `frontend/dist/`

## Deployment

### Backend (Render)
1. Push your code to GitHub
2. Connect your GitHub repo to Render
3. Create a new Web Service
4. Set environment variables in Render dashboard:
   - `MONGO_URI`
   - `SUPER_SECRET`
   - `TEST_KEY`
   - `TEST_SECRET`
   - `CLIENT_URL` (your Vercel frontend URL)
5. Set start command to `npm start`

### Frontend (Vercel)
1. Push your code to GitHub
2. Connect your GitHub repo to Vercel
3. Set environment variable:
   - `VITE_API_URL` (your Render backend URL)
4. Deploy

## API Endpoints

### Authentication
- `POST /auth/signUp` - Register user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user (protected)
- `PATCH /auth/users/:userId/role` - Update user role (admin only)

### Products
- `GET /products` - Get all products
- `GET /products/:id` - Get product by ID
- `GET /products/search/:name` - Search products by name
- `POST /products/addProduct` - Create product (admin only)
- `PUT /products/:id` - Update product (admin only)
- `DELETE /products/:id` - Delete product (admin only)

### Cart
- `GET /cart` - Get user's cart (protected)
- `POST /cart/add` - Add item to cart (protected)
- `POST /cart/remove` - Remove item from cart (protected)

### Orders
- `GET /orders` - Get user's orders (protected)
- `GET /orders/delivered` - Get delivered orders (protected)
- `GET /orders/cancelled` - Get cancelled orders (protected)
- `GET /orders/admin` - Get all orders paginated (admin only)
- `GET /orders/admin/summary` - Get order summary stats (admin only)
- `PATCH /orders/:id/status` - Update order status (admin only)

### Payment
- `POST /payment/create-order` - Create Razorpay order (protected)
- `POST /payment/verify` - Verify payment (protected)

## Features

✅ User authentication with JWT
✅ Admin dashboard with order and product management
✅ Product catalog with search
✅ Shopping cart functionality
✅ Order management with status tracking
✅ Razorpay payment integration
✅ Role-based access control
✅ Order statistics and analytics

## Important Notes

- ⚠️ Never commit `.env` files to GitHub
- Always set environment variables in your hosting platform
- The `SUPER_SECRET` key is used for JWT signing; keep it secure
- Default admin user can be created using `createAdmin.js` script

## Development

### Running Admin Setup
```bash
node backend/createAdmin.js
```

This script creates an admin user in the database. Configure email/password in the script before running.

## Troubleshooting

### CORS Errors
Make sure `CLIENT_URL` in backend `.env` matches your frontend URL.

### MongoDB Connection Issues
Verify your `MONGO_URI` is correct and your IP is whitelisted in MongoDB Atlas.

### Payment Integration
Test Razorpay credentials are provided. Switch to live credentials in production.

## License

ISC

## Support

For issues or questions, please create a GitHub issue.
