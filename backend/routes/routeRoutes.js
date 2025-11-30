import express from 'express';
import {
  optimizeRoute,
  getRoute,
  calculateDistance
} from '../controllers/routeController.js';

const router = express.Router();

// Optimize route for multiple waypoints (TSP solution)
router.post('/optimize', optimizeRoute);

// Get route between two points
router.get('/route', getRoute);

// Calculate distance between two points
router.get('/distance', calculateDistance);

export default router;