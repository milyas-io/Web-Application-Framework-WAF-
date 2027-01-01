const fs = require('fs/promises');
const path = require('path');
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.importProducts = asyncHandler(async (req, res) => {
  const filePath = path.join(__dirname, '..', 'data', 'productsInformation.json');
  const records = JSON.parse(await fs.readFile(filePath, 'utf8'));
  const { Product, RemoteProduct } = req.app.locals.models;
  await Product.deleteMany({});
  const localResult = await Product.insertMany(records, { ordered: false });
  let remoteCount = null;
  if (RemoteProduct) {
    await RemoteProduct.deleteMany({});
    const remoteResult = await RemoteProduct.insertMany(records, { ordered: false });
    remoteCount = remoteResult.length;
  }
  res.status(201).json({ success: true, localInserted: localResult.length, remoteInserted: remoteCount, message: 'Product data imported.' });
});
