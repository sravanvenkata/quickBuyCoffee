const express = require('express');
const Order = require('../models/Orders');
const requireAdmin = require('../middleware/adminOnly');
const router = express.Router();
const ALLOWED_STATUSES = ['placed', 'paid', 'shipped', 'delivered', 'cancelled'];
const mongoose = require('mongoose');

router.get('/',async(req,res)=>{
    try {
        const orders = await Order.find({ user: req.userId })
            .populate("orderItems.product")
            .sort({ createdAt: -1 });
        res.json(orders);
    }
    catch(error){
        res.status(500).json({message: "Server error", error: error.message });
    }
});

router.get('/delivered',async(req,res)=>{
     try {
        const orders = await Order.find({ 
            user: req.userId,
            status: 'delivered' })
            .populate("orderItems.product")
            .sort({ createdAt: -1 });
        res.json(orders);
    }
    catch(error){
        res.status(500).json({message: "Server error", error: error.message });
    }
});

router.get('/cancelled',async(req,res)=>{
     try {
        const orders = await Order.find({ 
            user: req.userId,
            status: 'cancelled' })
            .populate("orderItems.product")
            .sort({ createdAt: -1 });
        res.json(orders);
    }
    catch(error){
        res.status(500).json({message: "Server error", error: error.message });
    }
});

router.patch('/:id/status',requireAdmin, async(req,res)=>{
    try{
        const { status } = req.body;
        if(!ALLOWED_STATUSES.includes(status)){
            return res.status(400).json({message: 'Invalid status'});
        }
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({ message: 'Invalid order id' });
}
        const updateOrder = await Order.findByIdAndUpdate(
            req.params.id,{status},{new:true, runValidators:true}
        );
        if(!updateOrder){
            return res.status(404).json({message:'Order not found'});
        }
        res.json(updateOrder);
    }
    catch(error){
        res.status(500).json({message:'Server error',error:error.message});
    }
});

router.get('/admin',requireAdmin, async(req,res)=>{
    try{
        const { status, page = '1', limit = '20' } = req.query;
        const filter = {};
        const parsedPage = Number.parseInt(page, 10);
        const parsedLimit = Number.parseInt(limit, 10);

        if (Number.isNaN(parsedPage) || parsedPage < 1) {
            return res.status(400).json({ message: 'Invalid page value' });
        }

        if (Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
            return res.status(400).json({ message: 'Invalid limit value (1-100)' });
        }

        if (status) {
            if (!ALLOWED_STATUSES.includes(status)) {
                return res.status(400).json({ message: 'Invalid status filter' });
            }
            filter.status = status;
        }

        const skip = (parsedPage - 1) * parsedLimit;

        const [allOrders, totalOrders] = await Promise.all([
            Order.find(filter)
                .populate('orderItems.product')
                .populate('user', 'username email role')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parsedLimit),
            Order.countDocuments(filter)
        ]);

        const totalPages = Math.max(1, Math.ceil(totalOrders / parsedLimit));

        res.json({
            orders: allOrders,
            pagination: {
                totalOrders,
                totalPages,
                currentPage: parsedPage,
                pageSize: parsedLimit
            }
        });
    }
    catch(error){
          res.status(500).json({message:'Server error',error:error.message});
    }
});

router.get('/admin/summary', requireAdmin, async (req, res) => {
  try {
    const result = await Order.aggregate([  
      {
        $group: { //
          _id: null, // takes every row in it.
          totalOrders: { $sum: 1 }, // putting 1 makes u calculate one for one row
          totalSales: {
            $sum: {
              $cond: [
                { $in: ['$status', ['paid', 'delivered']] },
                { $ifNull: ['$totalAmount', 0] },
                0
              ]
            }
          },
          placed: { $sum: { $cond: [{ $eq: ['$status', 'placed'] }, 1, 0] } },
          paid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
          shipped: { $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] } },
          delivered: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } }
        }
      }
    ]);

    const row = result[0] || {
      totalOrders: 0, totalSales: 0, placed: 0, paid: 0, shipped: 0, delivered: 0, cancelled: 0
    };

    const summary = {
      totalOrders: row.totalOrders,
      totalSales: row.totalSales,
      countsByStatus: {
        placed: row.placed,
        paid: row.paid,
        shipped: row.shipped,
        delivered: row.delivered,
        cancelled: row.cancelled
      },
      activeOrders: row.placed + row.paid + row.shipped,
      completedOrders: row.delivered,
      inTransit: row.shipped
    };

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


module.exports = router;