require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDatabases = require('../config/db');
const createModels = require('../models');
(async () => {
  let connections;
  try {
    connections = await connectDatabases();
    const models = createModels(connections.local, connections.remote);
    const records = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'productsInformation.json'), 'utf8'));
    await models.Product.deleteMany({});
    const local = await models.Product.insertMany(records, { ordered: false });
    console.log(`Inserted ${local.length} products into local GroceryItems.products`);
    if (models.RemoteProduct) {
      await models.RemoteProduct.deleteMany({});
      const remote = await models.RemoteProduct.insertMany(records, { ordered: false });
      console.log(`Inserted ${remote.length} products into remote GroceryItems.products`);
    }
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { if (connections?.local) await connections.local.close(); if (connections?.remote) await connections.remote.close(); }
})();
