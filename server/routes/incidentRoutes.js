import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { createIncident, deleteIncident, getIncident, listIncidents, updateIncident, updateStatus } from '../controllers/incidentController.js';

const router = Router();
router.route('/').get(asyncHandler(listIncidents)).post(asyncHandler(createIncident));
router.patch('/:id/status', asyncHandler(updateStatus));
router.route('/:id').get(asyncHandler(getIncident)).put(asyncHandler(updateIncident)).delete(asyncHandler(deleteIncident));
export default router;
