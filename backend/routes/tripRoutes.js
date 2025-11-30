import express from 'express';
import {
  createTrip,
  getTripById,
  getAllTrips,
  deleteTrip
} from '../controllers/tripController.js';

const router = express.Router();

// Create new trip with optimized route
router.post('/', createTrip);

// Get all trips
router.get('/', getAllTrips);

// Get specific trip
router.get('/:id', getTripById);

// Delete trip
router.delete('/:id', deleteTrip);

export default router;