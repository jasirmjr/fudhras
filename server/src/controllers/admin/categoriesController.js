import Category from '../../models/Category.js';
import Video from '../../models/Video.js';
import { uploaded } from '../../middleware/upload.js';
import { PUBLIC_DIR, removeFile } from '../../utils/paths.js';
import { badRequest, conflict, notFound } from '../../utils/httpError.js';
import { slugify, toBool } from '../../utils/helpers.js';

async function uniqueSlug(name, excludeId) {
  const base = slugify(name) || 'category';
  let slug = base;
  for (let i = 2; await Category.exists({ slug, _id: { $ne: excludeId } }); i += 1) slug = `${base}-${i}`;
  return slug;
}

export async function listCategories(_req, res) {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1, createdAt: 1 }).lean(),
    Video.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({ categories: categories.map((c) => ({ ...c, id: c._id, videoCount: countMap.get(String(c._id)) || 0 })) });
}

export async function createCategory(req, res) {
  const name = String(req.body.name || '').trim();
  if (!name) throw badRequest('Category name is required');

  const category = await Category.create({
    name,
    slug: await uniqueSlug(name),
    description: req.body.description || '',
    order: Number(req.body.order) || 0,
    isActive: req.body.isActive === undefined ? true : toBool(req.body.isActive),
    thumbnail: uploaded(req, 'thumbnail') || '',
    previewVideo: uploaded(req, 'previewVideo') || '',
  });
  res.status(201).json({ category });
}

export async function updateCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw notFound('Category not found');

  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name) throw badRequest('Category name is required');
    if (name !== category.name) category.slug = await uniqueSlug(name, category._id);
    category.name = name;
  }
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.order !== undefined) category.order = Number(req.body.order) || 0;
  if (req.body.isActive !== undefined) category.isActive = toBool(req.body.isActive);

  for (const field of ['thumbnail', 'previewVideo']) {
    const file = uploaded(req, field);
    if (file) {
      removeFile(PUBLIC_DIR, category[field]);
      category[field] = file;
    } else if (toBool(req.body[`remove_${field}`])) {
      removeFile(PUBLIC_DIR, category[field]);
      category[field] = '';
    }
  }

  await category.save();
  res.json({ category });
}

export async function deleteCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw notFound('Category not found');
  if (await Video.exists({ category: category._id })) {
    throw conflict('Move or delete the stories in this category first');
  }
  removeFile(PUBLIC_DIR, category.thumbnail);
  removeFile(PUBLIC_DIR, category.previewVideo);
  await category.deleteOne();
  res.json({ message: 'Category deleted' });
}
