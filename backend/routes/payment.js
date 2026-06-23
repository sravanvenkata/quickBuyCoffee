const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Cart = require('../models/Cart');
const Order = require('../models/Orders');
require('dotenv').config();

const razorpay = new Razorpay({
  key_id: process.env.TEST_KEY,
  key_secret: process.env.TEST_SECRET,
});

router.post('/create-order' , async(req , res) =>{

    try{
        const { shippingAddress } = req.body;
        const cart = await Cart.findOne({user: req.userId}).populate('cartItems.product')
    
        if(!cart || !cart.cartItems || cart.cartItems.length == 0){
            return res.status(400).json({message: 'Cart is empty'});
        }
        const orderItems = cart.cartItems.map((item) =>{
            const price = Number(item.product?.price ?? 0);
            const quantity = Number(item.quantity || 0);

            return{
                product: item.product._id,
                quantity,
                priceAtPurchase: price,
            };
        });

        const totalAmount = orderItems.reduce((sum , item) =>{
            return sum + item.priceAtPurchase*item.quantity;
        }, 0)

        const razorpayOrder = await razorpay.orders.create({
            amount: totalAmount*100,
            currency: 'INR',
            receipt: `order_rcpt_${Date.now()}`,
        });

        const order = await Order.create({
            user: req.userId,
            orderItems,
            shippingAddress: shippingAddress || '',
            totalAmount,
            status: 'placed',
            paymentStatus: 'pending',
        });

        res.status(200).json({
            message: 'Order created successfully',
            razorpayOrder,
            orderId: order._id,
          amount: totalAmount,
            keyId: process.env.TEST_KEY,
        });
    }
    catch(err){
      console.error('Payment create-order failed:', err);
        res.status(500).json({
            message: 'Failed to create order',
        error: err.message,
        });
    }
});

router.post('/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.TEST_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    await Order.findByIdAndUpdate(orderId, {
      paymentStatus: 'paid',
      status: 'paid',
    });

    await Cart.findOneAndUpdate(
      { user: req.userId },
      { cartItems: [] }
    );

    res.status(200).json({ message: 'Payment verified successfully' });
  } catch (err) {
    res.status(500).json({
      message: 'Payment verification failed',
      error: err.message,
    });
  }
});

module.exports = router;