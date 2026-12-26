import Institute from '../../models/Institute.js';
import User from '../../models/User.js';
import { badRequest, conflict, notFound } from '../../utils/httpError.js';

function readBody(body) {
  const data = {};
  for (const f of ['name', 'contactPerson', 'phone', 'place']) {
    if (body[f] !== undefined) data[f] = String(body[f]).trim();
  }
  if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (body.price !== undefined) data.price = Number(body.price);
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
  return data;
}

function validate(data, isNew) {
  if (isNew || data.name !== undefined) if (!data.name) throw badRequest('Institute name is required');
  if (isNew || data.code !== undefined) if (!data.code || data.code.length < 3) throw badRequest('Code must be at least 3 letters/numbers');
  if (isNew || data.price !== undefined) if (!(data.price >= 1)) throw badRequest('Price must be at least ₹1');
}

export async function listInstitutes(_req, res) {
  const [institutes, counts] = await Promise.all([
    Institute.find().sort({ createdAt: -1 }).lean(),
    User.aggregate([
      { $match: { institute: { $ne: null }, purchasedAt: { $ne: null } } },
      { $group: { _id: '$institute', count: { $sum: 1 }, revenue: { $sum: '$amountPaid' } } },
    ]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));
  res.json({
    institutes: institutes.map((i) => ({
      ...i,
      id: i._id,
      memberCount: map.get(String(i._id))?.count || 0,
      revenue: map.get(String(i._id))?.revenue || 0,
    })),
  });
}

export async function createInstitute(req, res) {
  const data = readBody(req.body);
  validate(data, true);
  const institute = await Institute.create(data);
  res.status(201).json({ institute });
}

export async function updateInstitute(req, res) {
  const data = readBody(req.body);
  validate(data, false);
  const institute = await Institute.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true });
  if (!institute) throw notFound('Institute not found');
  res.json({ institute });
}

export async function deleteInstitute(req, res) {
  if (await User.exists({ institute: req.params.id })) {
    throw conflict('Members have joined through this institute. Deactivate it instead of deleting.');
  }
  const institute = await Institute.findByIdAndDelete(req.params.id);
  if (!institute) throw notFound('Institute not found');
  res.json({ message: 'Institute deleted' });
}
