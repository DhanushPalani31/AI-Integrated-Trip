import express from 'express';
import {
  searchPlaces,
  getRestaurants,
  getHotels,
  getAttractions,
  getCafes
} from '../controllers/placeController.js';

const router = express.Router();

// Search for places
router.get('/search', searchPlaces);

// Get restaurants (sorted by rating)
router.get('/restaurants', getRestaurants);

// Get hotels (sorted by rating)
router.get('/hotels', getHotels);

// Get attractions (sorted by rating)
router.get('/attractions', getAttractions);

// Get cafes (sorted by rating)
router.get('/cafes', getCafes);

export default router;