const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const records = require('../data/productsInformation.json');

test('productsInformation contains exactly 1000 records', () => {
  assert.equal(records.length, 1000);
});
test('each product has all five required fields with valid values', () => {
  for (const item of records) {
    assert.equal(typeof item.productName, 'string');
    assert.equal(typeof item.firmName, 'string');
    assert.equal(typeof item.price, 'number');
    assert.equal(typeof item.quantity, 'number');
    assert.ok(!Number.isNaN(Date.parse(item.expiryDate)));
  }
});
test('required MVC files exist', () => {
  for (const file of ['models/product.js','models/resume.js','controllers/productController.js','controllers/resumeController.js','routes/productRoutes.js','routes/resumeRoutes.js','views/home.ejs','views/newCV.ejs','views/edit.ejs','views/details.ejs']) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', file)), `${file} should exist`);
  }
});
