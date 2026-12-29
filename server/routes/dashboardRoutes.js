import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { getDashboardStats } from '../controllers/dashboardController.js';

const router = Router();
router.get('/stats', asyncHandler(getDashboardStats));
export default router;
