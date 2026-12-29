import mongoose from 'mongoose';

export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const CATEGORIES = ['Infrastructure', 'Deployment', 'Networking', 'Security', 'Database', 'Monitoring', 'Other'];

const activitySchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true, maxlength: 240 },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 3000 },
  severity: { type: String, required: true, enum: SEVERITIES },
  category: { type: String, required: true, enum: CATEGORIES },
  status: { type: String, enum: STATUSES, default: 'OPEN' },
  assignedTo: { type: String, required: [true, 'Assignee is required'], trim: true, minlength: 2, maxlength: 80 },
  affectedService: { type: String, required: [true, 'Affected service is required'], trim: true, minlength: 2, maxlength: 100 },
  activityHistory: { type: [activitySchema], default: [] }
}, { timestamps: true, versionKey: false });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ category: 1, createdAt: -1 });
incidentSchema.index({ title: 'text', description: 'text', affectedService: 'text', assignedTo: 'text' });

export default mongoose.model('Incident', incidentSchema);
