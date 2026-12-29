import Incident from '../models/Incident.js';

export async function getDashboardStats(req, res) {
  const [total, statuses, severities, recent] = await Promise.all([
    Incident.countDocuments(),
    Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Incident.find().sort({ updatedAt: -1 }).limit(5).lean()
  ]);
  const byStatus = Object.fromEntries(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(k => [k, statuses.find(x => x._id === k)?.count || 0]));
  const bySeverity = Object.fromEntries(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(k => [k, severities.find(x => x._id === k)?.count || 0]));
  res.json({ success: true, data: { total, byStatus, bySeverity, critical: bySeverity.CRITICAL, recent } });
}
