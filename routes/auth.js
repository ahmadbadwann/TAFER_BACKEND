const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// تسجيل مدير (مرة واحدة فقط)
router.post('/setup', async (req, res) => {
  try {
    const exists = await Admin.findOne();
    if (exists) return res.status(400).json({ message: 'المدير موجود مسبقاً' });
    const admin = new Admin({ username: req.body.username, password: req.body.password });
    await admin.save();
    res.json({ message: '✅ تم إنشاء المدير بنجاح' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// تسجيل الدخول
router.post('/login', async (req, res) => {
  try {
    const admin = await Admin.findOne({ username: req.body.username });
    if (!admin) return res.status(400).json({ message: 'اسم المستخدم غير صحيح' });
    const valid = await admin.comparePassword(req.body.password);
    if (!valid) return res.status(400).json({ message: 'كلمة المرور غير صحيحة' });
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, username: admin.username });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
