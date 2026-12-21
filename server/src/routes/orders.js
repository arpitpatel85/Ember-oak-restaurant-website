import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import { authenticateUser } from '../middleware/auth.js';
import { isDbConnected } from '../config/db.js';
import { memory } from '../data/state.js';
import { priceProduct } from '../services/pricing.js';

const router = Router();
router.use(authenticateUser);

router.post('/', async (req, res, next) => {
  try {
    const raw = req.body.items;
    if (!Array.isArray(raw) || !raw.length || raw.length > 30) {
      return res.status(400).json({ message: 'Your bag is empty or too large.' });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const row of raw) {
      const qty = Number(row.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ message: 'Each item quantity must be between 1 and 20.' });
      }

      let p;
      if (isDbConnected()) {
        if (mongoose.isValidObjectId(row.productId)) {
          p = await Product.findOne({ _id: row.productId, isDeleted: false });
        }
        if (!p) {
          p = await Product.findOne({ slug: row.productId, isDeleted: false });
        }
        if (!p) {
          p = memory.products.find(x => String(x._id) === String(row.productId) || x.slug === String(row.productId));
        }
      } else {
        p = memory.products.find(x => String(x._id) === String(row.productId) || x.slug === String(row.productId));
      }

      if (!p || p.isAvailable === false) {
        return res.status(400).json({ message: 'One of the dishes is no longer available.' });
      }

      if (p.trackStock && Number(p.stock) < qty) {
        return res.status(400).json({ message: `Not enough stock for ${p.name}.` });
      }

      const pricing = priceProduct(p);
      const lineTotal = pricing.price * qty;
      subtotal += lineTotal;

      orderItems.push({
        productId: mongoose.isValidObjectId(p._id) ? p._id : undefined,
        productName: p.name,
        slug: p.slug,
        image: p.images?.[0]?.url || p.image,
        quantity: qty,
        unitPrice: pricing.price,
        originalUnitPrice: pricing.originalPrice,
        lineTotal
      });
    }

    const deliveryFee = subtotal >= 699 ? 0 : 49;
    const tax = 0;
    const totalAmount = subtotal + deliveryFee + tax;
    const paymentMethod = req.body.paymentMethod === 'razorpay' ? 'razorpay' : 'cod';
    const address = req.body.address || {};

    if (!address.line1 || !address.city || !address.pincode) {
      return res.status(400).json({ message: 'A delivery address is required.' });
    }

    let dbUserId = req.user._id;
    if (isDbConnected()) {
      if (!mongoose.isValidObjectId(dbUserId)) {
        let dbUser = await User.findOne({ email: req.user.email });
        if (!dbUser) {
          dbUser = await User.create({
            name: req.user.name,
            email: req.user.email,
            passwordHash: 'migrated-session-hash',
            phone: req.user.phone,
            role: req.user.role || 'user'
          });
        }
        dbUserId = dbUser._id;
      }
    }

    const orderData = {
      userId: dbUserId,
      items: orderItems,
      deliveryAddress: {
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state || 'Uttar Pradesh',
        pincode: address.pincode,
        instructions: address.instructions
      },
      subtotal,
      deliveryFee,
      tax,
      totalAmount,
      paymentMethod,
      status: 'Pending',
      paymentStatus: 'Pending',
      statusHistory: [{ status: 'Pending', at: new Date(), by: String(dbUserId) }]
    };

    let order;
    if (isDbConnected()) {
      const reservations = [];
      try {
        for (const item of orderItems) {
          if (item.productId && mongoose.isValidObjectId(item.productId)) {
            const p = await Product.findById(item.productId);
            if (p?.trackStock) {
              const updated = await Product.updateOne(
                { _id: p._id, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } }
              );
              if (!updated.modifiedCount) {
                const conflict = new Error('Stock changed while your order was being placed. Please try again.');
                conflict.status = 409;
                throw conflict;
              }
              reservations.push({ productId: p._id, quantity: item.quantity });
            }
          }
        }
        order = await Order.create(orderData);
        await Payment.create({
          orderId: order._id,
          userId: dbUserId,
          provider: paymentMethod,
          amount: totalAmount,
          status: 'created'
        });
      } catch (error) {
        if (order) {
          await Payment.deleteMany({ orderId: order._id });
          await Order.deleteOne({ _id: order._id });
        }
        for (const reservation of reservations) {
          await Product.updateOne({ _id: reservation.productId }, { $inc: { stock: reservation.quantity } });
        }
        throw error;
      }
    } else {
      order = { ...orderData, _id: crypto.randomUUID(), createdAt: new Date() };
      memory.orders.push(order);
      memory.payments.push({
        orderId: order._id,
        userId: dbUserId,
        provider: paymentMethod,
        amount: totalAmount,
        status: 'created'
      });
    }

    res.status(201).json({
      order: {
        _id: order._id,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus
      }
    });
  } catch (e) {
    next(e);
  }
});

router.get('/my-orders', async (req, res, next) => {
  try {
    let rows = [];
    if (isDbConnected()) {
      const userIds = [];
      if (mongoose.isValidObjectId(req.user._id)) {
        userIds.push(req.user._id);
      }
      const dbUser = await User.findOne({ email: req.user.email });
      if (dbUser && !userIds.some(id => String(id) === String(dbUser._id))) {
        userIds.push(dbUser._id);
      }
      if (userIds.length > 0) {
        rows = await Order.find({ userId: { $in: userIds } }).sort({ createdAt: -1 }).limit(100);
      }
    }
    if (!rows.length) {
      rows = memory.orders.filter(x => String(x.userId) === String(req.user._id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json({ orders: rows });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    let order;
    if (isDbConnected() && mongoose.isValidObjectId(req.params.id)) {
      order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    }
    if (!order) {
      order = memory.orders.find(x => String(x._id) === String(req.params.id) && String(x.userId) === String(req.user._id));
    }
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (e) {
    next(e);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    let order;
    if (isDbConnected() && mongoose.isValidObjectId(req.params.id)) {
      order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    }
    if (!order) {
      order = memory.orders.find(x => String(x._id) === String(req.params.id) && String(x.userId) === String(req.user._id));
    }
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (!['Pending', 'Confirmed'].includes(order.status)) {
      return res.status(409).json({ message: 'This order can no longer be cancelled online.' });
    }

    order.status = 'Cancelled';
    order.cancelReason = String(req.body.reason || 'Customer request').slice(0, 250);
    order.statusHistory?.push({ status: 'Cancelled', at: new Date(), by: String(req.user._id) });

    if (isDbConnected() && order.save) {
      await order.save();
      for (const item of order.items) {
        if (item.productId && mongoose.isValidObjectId(item.productId)) {
          await Product.updateOne({ _id: item.productId, trackStock: true }, { $inc: { stock: item.quantity } });
        }
      }
    }
    res.json({ order });
  } catch (e) {
    next(e);
  }
});

export default router;
