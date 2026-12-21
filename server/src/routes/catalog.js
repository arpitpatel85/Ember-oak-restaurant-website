import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { isDbConnected } from '../config/db.js';
import { memory } from '../data/state.js';
import { priceProduct } from '../services/pricing.js';

const router = Router();

function transform(p) {
  const raw = p?.toObject ? p.toObject() : p;
  const priced = priceProduct(raw);
  return {
    ...raw,
    category: raw.categoryName || raw.category?.name || raw.category || 'Menu',
    price: priced.price,
    originalPrice: priced.originalPrice,
    discount: priced.discount,
    averageRating: raw.averageRating ?? raw.rating ?? 0,
    rating: raw.averageRating ?? raw.rating ?? 0,
    image: raw.images?.[0]?.url || raw.image || '/images/hero-burger.jpg',
    featured: raw.isFeatured ?? raw.featured ?? false,
    bestseller: raw.isBestseller ?? raw.bestseller ?? false,
    prep: raw.preparationTime ? `${raw.preparationTime} min` : raw.prep || '18 min'
  };
}

router.get('/products', async (req, res, next) => {
  try {
    let rows;
    if (isDbConnected()) {
      const filter = { isDeleted: false };
      if (req.query.category) filter.categoryName = new RegExp(`^${escapeRegex(req.query.category)}$`, 'i');
      if (req.query.q) filter.$text = { $search: req.query.q };
      if (req.query.available === 'true') filter.isAvailable = true;
      rows = await Product.find(filter).sort({ isFeatured: -1, createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 100, 100));
    } else {
      rows = memory.products.filter(p => p.isAvailable !== false);
    }
    const result = rows.map(transform);
    res.json({ products: result, total: result.length });
  } catch (e) {
    next(e);
  }
});

router.get('/products/featured', async (req, res, next) => {
  try {
    let rows = isDbConnected() ? await Product.find({ isDeleted: false, isFeatured: true, isAvailable: true }).limit(8) : memory.products.filter(p => p.featured);
    res.json({ products: rows.map(transform) });
  } catch (e) {
    next(e);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    let p;
    if (isDbConnected()) {
      if (mongoose.isValidObjectId(req.params.id)) {
        p = await Product.findOne({ _id: req.params.id, isDeleted: false });
      }
      if (!p) {
        p = await Product.findOne({ slug: req.params.id, isDeleted: false });
      }
      if (!p) {
        p = memory.products.find(x => String(x._id) === String(req.params.id) || x.slug === req.params.id);
      }
    } else {
      p = memory.products.find(x => String(x._id) === String(req.params.id) || x.slug === req.params.id);
    }
    if (!p) return res.status(404).json({ message: 'Dish not found.' });
    res.json({ product: transform(p) });
  } catch (e) {
    next(e);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const rows = isDbConnected() ? await Category.find({ isActive: true }).sort({ name: 1 }) : memory.categories;
    res.json({ categories: rows });
  } catch (e) {
    next(e);
  }
});

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default router;
