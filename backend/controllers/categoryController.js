const { callProcedure, firstRow } = require('../config/database');

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const validId = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

const getCategories = async (req, res, next) => {
  try {
    const categories = (await callProcedure('sp_categories_list'))[0] || [];
    res.json(categories.map((category) => ({ ...category, _id: Number(category._id), productCount: Number(category.productCount) })));
  } catch (error) { next(error); }
};

const createCategory = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    const category = firstRow(await callProcedure('sp_category_create', [name, slugify(name), req.body.description || '']));
    res.status(201).json({ ...category, _id: Number(category._id) });
  } catch (error) { next(error); }
};

const updateCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body.name || '').trim();
    if (!validId(id)) return res.status(404).json({ message: 'Category not found' });
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    const category = firstRow(await callProcedure('sp_category_update', [id, name, slugify(name), req.body.description ?? '']));
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ ...category, _id: Number(category._id) });
  } catch (error) { next(error); }
};

const deleteCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(404).json({ message: 'Category not found' });
    const result = firstRow(await callProcedure('sp_category_delete', [id]));
    if (!result?.affectedRows) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (error) { next(error); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
