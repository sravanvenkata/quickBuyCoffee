const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const app = express();
const port = process.env.PORT || 5000;
require('dotenv').config();
const http = require('http');
const server = http.createServer(app);
const authMiddleware = require('./middleware/middleauth');
app.use(express.json());
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = [
    process.env.CLIENT_URL,
    ...(!isProduction ? ['http://localhost:5173'] : []),
].filter(Boolean);

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be set');
}

const cookieSameSite = isProduction ? 'none' : 'lax';
if (isProduction) {
    app.set('trust proxy', 1);
}

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));
app.use((req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    if (!allowedOrigins.includes(req.get('origin'))) {
        return res.status(403).json({ message: 'Invalid request origin' });
    }

    next();
});
app.use(session({
    name: 'quikbuy.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        collectionName: 'sessions',
    }),
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: cookieSameSite,
        maxAge: 24 * 60 * 60 * 1000,
    },
}));
mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log('MongoDB connected');
    })
    .catch((error)=>{
        console.error('MongoDB error: ',error);
    });


app.use('/auth',require('./routes/auth'));

app.get("/protected", authMiddleware, (req, res) => {
  res.json({ message: "Access granted", userId: req.userId });
});
app.use('/products', require('./routes/products'));

app.use('/orders',authMiddleware,require('./routes/orders'));

app.use('/cart',authMiddleware,require('./routes/cart'));

app.use('/payment', authMiddleware, require('./routes/payment'));

server.listen(port,()=>{
    console.log('server running');
})

