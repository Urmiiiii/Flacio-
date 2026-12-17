const { callProcedure, firstRow } = require('../config/database');

const getBanners = async (req, res, next) => {
  try {
    const banners = (await callProcedure('sp_banners_list', [req.query.all === 'true' ? 1 : 0]))[0] || [];
    res.json(banners.map((banner) => ({ ...banner, _id: Number(banner._id), isActive: Boolean(banner.isActive), order: Number(banner.order) })));
  } catch (error) { next(error); }
};

const createBanner = async (req, res, next) => {
  try {
    const banner = firstRow(await callProcedure('sp_banner_create', [JSON.stringify(req.body)]));
    res.status(201).json({ ...banner, _id: Number(banner._id), isActive: Boolean(banner.isActive), order: Number(banner.order) });
  } catch (error) { next(error); }
};

const updateBanner = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(404).json({ message: 'Banner not found' });
    const banner = firstRow(await callProcedure('sp_banner_update', [id, JSON.stringify(req.body)]));
    if (!banner) return res.status(404).json({ message: 'Banner not found' });
    res.json({ ...banner, _id: Number(banner._id), isActive: Boolean(banner.isActive), order: Number(banner.order) });
  } catch (error) { next(error); }
};

const deleteBanner = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(404).json({ message: 'Banner not found' });
    const result = firstRow(await callProcedure('sp_banner_delete', [id]));
    if (!result?.affectedRows) return res.status(404).json({ message: 'Banner not found' });
    res.json({ message: 'Banner deleted' });
  } catch (error) { next(error); }
};

module.exports = { getBanners, createBanner, updateBanner, deleteBanner };
