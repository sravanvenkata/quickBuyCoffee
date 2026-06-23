const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/middleauth');
const requireAdmin = require('../middleware/adminOnly');

const router = express.Router();

router.get('/',async(req,res)=>{
    try{
        const products = await Product.find({});
        res.json(products);
    }catch(error){
        res.status(500).json({message: 'Server error', error: error.message});
    }
});

router.get('/search/:name',async(req,res)=>{
    try{
        const { name } = req.params;

        const products = await Product.find({
            name: { $regex: `^${name}$` , $options: 'i'}, //tells DB no need of exact string, 
                                                          // 'i' tells of case-insensitive 
        });
        if(!products.length) return res.status(404).json({ message: 'No products found'});

        res.json(products);
    }
    catch(error){
        res.status(500).json({message:'Server error',error:error.message});
    }
});

router.get('/:id',async(req,res)=>{
   try{ 
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
    }catch(error){
        res.status(500).json({message: 'Server error', error: error.message});
    }
});

router.post('/addProduct', authMiddleware, requireAdmin, async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: 'Could not create product', error: error.message });
    }
});

router.put('/:id', authMiddleware, requireAdmin, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }

        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        res.status(400).json({ message: 'Could not update product', error: error.message });
    }
});

router.delete('/:id', authMiddleware, requireAdmin, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Could not delete product', error: error.message });
    }
});

module.exports = router;