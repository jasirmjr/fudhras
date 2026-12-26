import User from '../../models/User.js';
import Order from '../../models/Order.js';
import Video from '../../models/Video.js';
import Category from '../../models/Category.js';
import Institute from '../../models/Institute.js';
import Review from '../../models/Review.js';

export async function overview(_req, res) {
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const [members, revenueAgg, videos, categories, institutes, reviews, recentUsers, daily, byInstitute] =
    await Promise.all([
      User.countDocuments({ role: 'user', purchasedAt: { $ne: null } }),
      Order.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Video.countDocuments(),
      Category.countDocuments(),
      Institute.countDocuments(),
      Review.countDocuments(),
      User.find({ role: 'user', purchasedAt: { $ne: null } })
        .sort({ purchasedAt: -1 })
        .limit(6)
        .populate('institute', 'name')
        .lean(),
      Order.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } },
            sales: { $sum: 1 },
            revenue: { $sum: '$amount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'user', purchasedAt: { $ne: null } } },
        { $group: { _id: '$institute', count: { $sum: 1 }, revenue: { $sum: '$amountPaid' } } },
        { $lookup: { from: 'institutes', localField: '_id', foreignField: '_id', as: 'inst' } },
        { $project: { count: 1, revenue: 1, name: { $ifNull: [{ $arrayElemAt: ['$inst.name', 0] }, 'Direct (no institute)'] } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

  // Fill missing days so the chart has 30 points.
  const byDay = new Map(daily.map((d) => [d._id, d]));
  const last30 = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    last30.push({ date: key, sales: byDay.get(key)?.sales || 0, revenue: byDay.get(key)?.revenue || 0 });
  }

  res.json({
    totals: { members, revenue: revenueAgg[0]?.total || 0, videos, categories, institutes, reviews },
    last30,
    byInstitute,
    recentUsers: recentUsers.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      amountPaid: u.amountPaid,
      institute: u.institute?.name || null,
      purchasedAt: u.purchasedAt,
    })),
  });
}
