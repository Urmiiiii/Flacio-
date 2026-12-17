const { callProcedure, firstRow, parseJson } = require('../config/database');

const toProduct = (row) => row && ({
  ...row,
  _id: Number(row._id),
  category: row.category,
  images: parseJson(row.images, []),
  tags: parseJson(row.tags, []),
  reviews: parseJson(row.reviews, []),
  isFeatured: Boolean(row.isFeatured),
  isBestSeller: Boolean(row.isBestSeller),
});

const validId = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0;
const optionalNumber = (value) => value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value);
const makeSlug = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const [rows = [], totals = []] = await callProcedure('sp_products_list', [
      req.query.keyword || null, req.query.category || null,
      optionalNumber(req.query.minPrice), optionalNumber(req.query.maxPrice),
      req.query.sort || 'newest', page, limit,
      req.query.featured === 'true' ? 1 : 0, req.query.bestseller === 'true' ? 1 : 0,
    ]);
    const total = Number(totals[0]?.total || 0);
    res.json({ products: rows.map(toProduct), total, page, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

const getProductById = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
    const product = toProduct(firstRow(await callProcedure('sp_product_get', [Number(req.params.id)])));
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) { next(error); }
};

const createProduct = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name || !req.body.description || !req.body.category || !Number.isFinite(Number(req.body.price))) {
      return res.status(400).json({ message: 'Name, description, category, and a valid price are required' });
    }
    const slug = makeSlug(req.body.slug || name);
    const payload = {
      ...req.body,
      name,
      slug: `${slug}-${Date.now().toString(36)}`,
      images: Array.isArray(req.body.images) ? req.body.images : [],
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
    };
    const result = firstRow(await callProcedure('sp_product_create', [JSON.stringify(payload)]));
    const product = toProduct(firstRow(await callProcedure('sp_product_get', [Number(result.productId)])));
    res.status(201).json(product);
  } catch (error) { next(error); }
};

const updateProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(404).json({ message: 'Product not found' });
    const payload = { ...req.body };
    if (payload.name && !payload.slug) payload.slug = `${makeSlug(payload.name)}-${Date.now().toString(36)}`;
    await callProcedure('sp_product_update', [id, JSON.stringify(payload)]);
    const product = toProduct(firstRow(await callProcedure('sp_product_get', [id])));
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) { next(error); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(404).json({ message: 'Product not found' });
    const result = firstRow(await callProcedure('sp_product_delete', [id]));
    if (!result?.affectedRows) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) { next(error); }
};

const getProductStats = async (req, res, next) => {
  try {
    const [summaryRows = [], categoryRows = []] = await callProcedure('sp_product_stats');
    const summary = summaryRows[0] || {};
    res.json({
      totalProducts: Number(summary.totalProducts || 0), totalStock: Number(summary.totalStock || 0),
      outOfStock: Number(summary.outOfStock || 0), avgPrice: Number(summary.avgPrice || 0),
      featured: Number(summary.featured || 0), bestseller: Number(summary.bestseller || 0),
      byCategory: categoryRows.map((row) => ({ category: row.category, count: Number(row.count) })),
    });
  } catch (error) { next(error); }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getProductStats };
