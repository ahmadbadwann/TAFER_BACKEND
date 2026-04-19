const router = require('express').Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// جلب كل المنتجات (عام)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category, inStock: true } : { inStock: true };
    const products = await Product.find(filter).populate('category', 'name emoji').sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// جلب كل المنتجات للداشبورد (مع غير المتاح)
router.get('/all', auth, async (req, res) => {
  try {
    const products = await Product.find().populate('category', 'name emoji').sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// إضافة منتج
router.post('/', auth, async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    await product.populate('category', 'name emoji');
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// تعديل منتج
router.put('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('category', 'name emoji');
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// حذف منتج
router.delete('/:id', auth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: '✅ تم حذف المنتج' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
