const productsModel = require('../models/products.model');

function sendProductNotFound(req, res) {
  res.status(404).json({
    error: { status: 404, message: `Product with id ${req.params.id} not found` },
  });
}

async function listProducts(req, res) {
  const products = await productsModel.findAll({ category: req.query.category });
  res.json({ count: products.length, data: products });
}

async function getProduct(req, res) {
  const product = await productsModel.findById(req.params.id);
  if (!product) {
    return sendProductNotFound(req, res);
  }
  res.json({ data: product });
}

async function createProduct(req, res) {
  const product = await productsModel.create(req.body);
  res.status(201).set('Location', `/api/products/${product.id}`).json({ data: product });
}

async function replaceProduct(req, res) {
  const product = await productsModel.replace(req.params.id, req.body);
  if (!product) {
    return sendProductNotFound(req, res);
  }
  res.json({ data: product });
}

async function updateProduct(req, res) {
  const product = await productsModel.update(req.params.id, req.body);
  if (!product) {
    return sendProductNotFound(req, res);
  }
  res.json({ data: product });
}

async function deleteProduct(req, res) {
  const deleted = await productsModel.remove(req.params.id);
  if (!deleted) {
    return sendProductNotFound(req, res);
  }
  res.status(204).end();
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  replaceProduct,
  updateProduct,
  deleteProduct,
};
