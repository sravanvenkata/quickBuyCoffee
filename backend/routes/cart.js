const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');

const router = express.Router();

router.get('/',async(req,res)=>{
    try {
        const cart = await Cart.findOne({ user: req.userId }).populate('cartItems.product');
        res.json(cart || { user: req.userId, cartItems: [] });
    }
    catch(error){
        res.status(500).json({message: "Server error", error: error.message });
    }
});

router.post('/add', async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }

        const parsedQuantity = Number(quantity);
        if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        let cart = await Cart.findOne({ user: req.userId });

        if (!cart) {
            cart = await Cart.create({
                user: req.userId,
                cartItems: [{ product: productId, quantity: parsedQuantity }],
            });
        } else {
            const existingItem = cart.cartItems.find(
                (item) => item.product.toString() === productId
            );

            if (existingItem) {
                existingItem.quantity += parsedQuantity;
            } else {
                cart.cartItems.push({ product: productId, quantity: parsedQuantity });
            }

            await cart.save();
        }

        const populatedCart = await Cart.findById(cart._id).populate('cartItems.product');
        res.status(200).json(populatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Could not add item to cart', error: error.message });
    }
});

router.post('/remove', async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }

        const parsedQuantity = Number(quantity);
        if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        const cart = await Cart.findOne({ user: req.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const existingItem = cart.cartItems.find(
            (item) => item.product.toString() === productId
        );

        if (!existingItem) {
            return res.status(404).json({ message: 'Product not found in cart' });
        }

        if (existingItem.quantity > parsedQuantity) {
            existingItem.quantity -= parsedQuantity;
            await cart.save();
        } else {
            cart.cartItems = cart.cartItems.filter(
                (item) => item.product.toString() !== productId
            );

            if (cart.cartItems.length === 0) {
                await Cart.findByIdAndDelete(cart._id);
                return res.status(200).json({ user: req.userId, cartItems: [] });
            }

            await cart.save();
        }

        const populatedCart = await Cart.findById(cart._id).populate('cartItems.product');
        res.status(200).json(populatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Could not remove item from cart', error: error.message });
    }
});

module.exports = router;