import { Router } from 'express';
import { Category, Product, Advertisement, Order, Review, User } from '../models/index.js';
import { auth, admin, fail } from '../middleware/index.js';
const r = Router(), guard = [auth, admin];
r.get('/products', async (req, res) => {
  const q = {};
  if (req.query.search) q.title = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (req.query.category) q.category = String(req.query.category);
  res.json(await Product.find(q).sort('-createdAt').limit(200));
});
r.get('/products/random', async (req, res) => res.json(await Product.aggregate([{ $sample: { size: 12 } }])));
r.get('/products/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category');
  if (!product) fail(404, 'Product not found');
  res.json({ product, reviews: await Review.find({ product: product.id }) });
});
for (const [path, M] of [['products', Product], ['categories', Category], ['ads', Advertisement]]) {
  if (M !== Product) r.get(`/${path}`, async (req, res) => res.json(await M.find()));
  r.post(`/${path}`, guard, async (req, res) => res.status(201).json(await M.create(req.body)));
  r.put(`/${path}/:id`, guard, async (req, res) => res.json(await M.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
  r.delete(`/${path}/:id`, guard, async (req, res) => {
    if (M === Category && (await Product.exists({ category: req.params.id }))) fail(409, 'Move or delete its products first');
    await M.findByIdAndDelete(req.params.id);
    res.sendStatus(204);
  });
}
r.route('/products/:id/reviews').all(auth)
  .post(async (req, res) => res.json(await Review.findOneAndUpdate({ product: req.params.id, user: req.user.id }, { stars: req.body.stars, text: req.body.text, name: req.user.name }, { upsert: true, new: true, runValidators: true })))
  .delete(async (req, res) => { await Review.deleteOne({ product: req.params.id, user: req.user.id }); res.sendStatus(204); });
r.post('/orders', auth, async (req, res) => {
  const { items, address, phone } = req.body;
  if (!Array.isArray(items) || !items.length || !String(address || '').trim() || !/^03\d{9}$/.test(phone)) fail(400, 'Cart, address and a valid phone are required');
  const taken = [];
  try {
    for (const i of items) {
      const qty = Number(i.qty);
      if (!Number.isInteger(qty) || qty < 1) fail(400, 'Invalid quantity');
      const p = await Product.findOneAndUpdate({ _id: String(i.id), stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (!p) fail(409, 'Not enough stock for an item in your cart');
      taken.push({ product: p.id, title: p.title, image: p.images[0], price: p.price, qty });
    }
    res.status(201).json(await Order.create({ user: req.user.id, items: taken, address, phone, total: taken.reduce((s, i) => s + i.price * i.qty, 0) }));
  } catch (e) {
    for (const i of taken) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } });
    throw e;
  }
});
r.get('/orders', auth, async (req, res) => res.json(await Order.find({ user: req.user.id }).sort('-createdAt')));
r.get('/admin/orders', guard, async (req, res) => res.json(await Order.find().sort('-createdAt')));
r.put('/admin/orders/:id', guard, async (req, res) => res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })));
r.get('/admin/users', guard, async (req, res) => res.json(await User.find().select('name email phone role')));
export default r;
