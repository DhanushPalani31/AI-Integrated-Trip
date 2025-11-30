import overpassService from '../services/overpassService.js';
import osmService from '../services/openStreetMapService.js';

/**
 * Search for places
 */
export const searchPlaces = async (req, res) => {
  try {
    const { query, lat, lon } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query required' });
    }

    let results;

    if (lat && lon) {
      // Search near specific location
      results = await osmService.searchNearby(
        parseFloat(lat),
        parseFloat(lon),
        query
      );
    } else {
      // General geocoding search
      results = await osmService.geocode(query);
    }

    res.json({ success: true, results, count: results.length });
  } catch (error) {
    res.status(500).json({ error: 'Search failed', message: error.message });
  }
};

/**
 * Get restaurants near location
 */
export const getRestaurants = async (req, res) => {
  try {
    const { lat, lon, radius = 5000 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const restaurants = await overpassService.getRestaurants(
      parseFloat(lat),
      parseFloat(lon),
      parseInt(radius)
    );

    // Sort by rating (simulating Google reviews)
    const sorted = restaurants.sort((a, b) => b.rating - a.rating);

    res.json({ 
      success: true, 
      restaurants: sorted, 
      count: sorted.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch restaurants' });
  }
};

/**
 * Get hotels near location
 */
export const getHotels = async (req, res) => {
  try {
    const { lat, lon, radius = 5000 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const hotels = await overpassService.getHotels(
      parseFloat(lat),
      parseFloat(lon),
      parseInt(radius)
    );

    // Sort by rating
    const sorted = hotels.sort((a, b) => b.rating - a.rating);

    res.json({ 
      success: true, 
      hotels: sorted, 
      count: sorted.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
};

/**
 * Get attractions near location
 */
export const getAttractions = async (req, res) => {
  try {
    const { lat, lon, radius = 5000 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const attractions = await overpassService.getAttractions(
      parseFloat(lat),
      parseFloat(lon),
      parseInt(radius)
    );

    // Sort by rating
    const sorted = attractions.sort((a, b) => b.rating - a.rating);

    res.json({ 
      success: true, 
      attractions: sorted, 
      count: sorted.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attractions' });
  }
};

/**
 * Get cafes near location
 */
export const getCafes = async (req, res) => {
  try {
    const { lat, lon, radius = 3000 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const cafes = await overpassService.getCafes(
      parseFloat(lat),
      parseFloat(lon),
      parseInt(radius)
    );

    const sorted = cafes.sort((a, b) => b.rating - a.rating);

    res.json({ 
      success: true, 
      cafes: sorted, 
      count: sorted.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cafes' });
  }
};