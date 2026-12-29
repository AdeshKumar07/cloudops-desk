import mongoose from 'mongoose';
import Incident, { CATEGORIES, SEVERITIES, STATUSES } from '../models/Incident.js';

const allowedFields = ['title', 'description', 'severity', 'category', 'assignedTo', 'affectedService'];
const validateId = id => mongoose.isValidObjectId(id);
const fail = (status, message) => Object.assign(new Error(message), { status });

export async function listIncidents(req, res) {
  const { search = '', severity, status, category, sort = 'newest' } = req.query;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw fail(400, 'Page must be positive and limit must be between 1 and 100');
  if (severity && !SEVERITIES.includes(severity)) throw fail(400, 'Invalid severity filter');
  if (status && !STATUSES.includes(status)) throw fail(400, 'Invalid status filter');
  if (category && !CATEGORIES.includes(category)) throw fail(400, 'Invalid category filter');
  const filter = {};
  if (severity) filter.severity = severity;
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ['title', 'description', 'affectedService', 'assignedTo'].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, severity: { severity: -1, createdAt: -1 }, updated: { updatedAt: -1 } };
  if (!sortMap[sort]) throw fail(400, 'Invalid sort value');
  const [items, total] = await Promise.all([
    Incident.find(filter).sort(sortMap[sort]).skip((page - 1) * limit).limit(limit).lean(),
    Incident.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function getIncident(req, res) {
  if (!validateId(req.params.id)) throw fail(400, 'Invalid incident ID');
  const item = await Incident.findById(req.params.id);
  if (!item) throw fail(404, 'Incident not found');
  res.json({ success: true, data: item });
}

export async function createIncident(req, res) {
  const input = Object.fromEntries(allowedFields.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
  const item = await Incident.create({ ...input, activityHistory: [{ message: 'Incident reported' }] });
  res.status(201).json({ success: true, data: item });
}

export async function updateIncident(req, res) {
  if (!validateId(req.params.id)) throw fail(400, 'Invalid incident ID');
  const input = Object.fromEntries(allowedFields.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
  if (!Object.keys(input).length) throw fail(400, 'Provide at least one editable field');
  const item = await Incident.findById(req.params.id);
  if (!item) throw fail(404, 'Incident not found');
  Object.assign(item, input);
  item.activityHistory.push({ message: 'Incident details updated' });
  await item.save();
  res.json({ success: true, data: item });
}

export async function updateStatus(req, res) {
  if (!validateId(req.params.id)) throw fail(400, 'Invalid incident ID');
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw fail(400, 'A valid status is required');
  const item = await Incident.findById(req.params.id);
  if (!item) throw fail(404, 'Incident not found');
  if (item.status !== status) {
    item.activityHistory.push({ message: `Status changed from ${item.status.replace('_', ' ')} to ${status.replace('_', ' ')}` });
    item.status = status;
    await item.save();
  }
  res.json({ success: true, data: item });
}

export async function deleteIncident(req, res) {
  if (!validateId(req.params.id)) throw fail(400, 'Invalid incident ID');
  const item = await Incident.findByIdAndDelete(req.params.id);
  if (!item) throw fail(404, 'Incident not found');
  res.json({ success: true, message: 'Incident deleted' });
}
