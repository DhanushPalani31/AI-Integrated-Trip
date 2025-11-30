import Trip from '../models/Trip.js';
import osmService from '../services/openStreetMapService.js';
import overpassService from '../services/overpassService.js';
import routeOptimizer from '../services/routeOptimizer.js';
import aiService from '../services/aiService.js';

/**
 * Create a new trip with optimized route
 */
export const createTrip = async (req, res) => {
  try {
    const { destination, startDate, endDate, travelers, budget, interests } = req.body;

    // Validate input
    if (!destination || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Step 1: Geocode destination
    console.log('🔍 Geocoding destination...');
    const locations = await osmService.geocode(destination);
    if (!locations || locations.length === 0) {
      return res.status(404).json({ error: 'Destination not found' });
    }

    const destCoords = locations[0];
    console.log(`📍 Found: ${destCoords.name} at ${destCoords.lat}, ${destCoords.lon}`);

    // Step 2: Fetch places in parallel
    console.log('🔎 Fetching restaurants, hotels, and attractions...');
    const radius = days > 3 ? 10000 : 5000; // Larger radius for longer trips

    const [restaurants, hotels, attractions] = await Promise.all([
      overpassService.getRestaurants(destCoords.lat, destCoords.lon, radius),
      overpassService.getHotels(destCoords.lat, destCoords.lon, radius),
      overpassService.getAttractions(destCoords.lat, destCoords.lon, radius)
    ]);

    console.log(`✅ Found: ${restaurants.length} restaurants, ${hotels.length} hotels, ${attractions.length} attractions`);

    // Step 3: Sort by rating (simulated Google review style)
    const sortedRestaurants = restaurants
      .sort((a, b) => b.rating - a.rating)
      .slice(0, Math.min(20, days * 5));

    const sortedHotels = hotels
      .sort((a, b) => b.rating - a.rating)
      .slice(0, Math.min(10, days * 2));

    const sortedAttractions = attractions
      .sort((a, b) => b.rating - a.rating)
      .slice(0, Math.min(30, days * 6));

    // Step 4: Create day-wise itinerary with route optimization
    console.log('🗺️ Creating optimized itinerary...');
    const itinerary = [];
    const attractionsPerDay = routeOptimizer.distributePlacesByDays(sortedAttractions, days);

    for (let day = 0; day < days; day++) {
      const dayPlaces = attractionsPerDay[day];
      
      if (dayPlaces && dayPlaces.length > 0) {
        // Optimize route for the day
        const optimizedRoute = await routeOptimizer.optimizeRoute(
          dayPlaces.map(p => ({
            lat: p.coordinates.lat,
            lon: p.coordinates.lon,
            name: p.name
          }))
        );

        itinerary.push({
          day: day + 1,
          date: new Date(start.getTime() + day * 24 * 60 * 60 * 1000),
          places: optimizedRoute.waypoints.map((wp, idx) => ({
            ...dayPlaces[idx],
            visitOrder: wp.order
          })),
          totalDistance: optimizedRoute.distance,
          estimatedTime: optimizedRoute.duration,
          route: optimizedRoute.geometry
        });
      }
    }

    // Step 5: Calculate overall optimized route
    const allWaypoints = sortedAttractions.slice(0, 10).map(p => ({
      lat: p.coordinates.lat,
      lon: p.coordinates.lon,
      name: p.name
    }));

    const overallRoute = await routeOptimizer.optimizeRoute(allWaypoints);

    // Step 6: Get AI suggestions (optional - can fail gracefully)
    let aiSuggestions = {
      tips: [
        `Best to visit ${destination} during ${this.getBestSeason(start)}`,
        'Book accommodations in advance for better rates',
        'Try local cuisine at highly-rated restaurants'
      ],
      warnings: [],
      bestTimeToVisit: this.getBestSeason(start)
    };

    try {
      const aiData = await aiService.generateTripSuggestions(destination, days, interests);
      if (aiData) aiSuggestions = { ...aiSuggestions, ...aiData };
    } catch (error) {
      console.log('AI suggestions unavailable, using defaults');
    }

    // Step 7: Save trip to database
    const trip = new Trip({
      destination,
      destinationCoords: {
        lat: destCoords.lat,
        lon: destCoords.lon
      },
      startDate: start,
      endDate: end,
      days,
      travelers,
      budget,
      interests,
      itinerary,
      restaurants: sortedRestaurants,
      hotels: sortedHotels,
      attractions: sortedAttractions,
      optimizedRoute: {
        totalDistance: overallRoute.distance,
        totalTime: overallRoute.duration,
        waypoints: overallRoute.waypoints
      },
      aiSuggestions
    });

    await trip.save();

    console.log('✅ Trip created successfully!');
    res.status(201).json({
      success: true,
      trip
    });

  } catch (error) {
    console.error('Trip Creation Error:', error);
    res.status(500).json({ 
      error: 'Failed to create trip', 
      message: error.message 
    });
  }
};

/**
 * Get trip by ID
 */
export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    res.json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trip' });
  }
};

/**
 * Get all trips
 */
export const getAllTrips = async (req, res) => {
  try {
    const { userId = 'guest', limit = 10 } = req.query;
    
    const trips = await Trip.find({ userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, trips, count: trips.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
};

/**
 * Delete trip
 */
export const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    res.json({ success: true, message: 'Trip deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete trip' });
  }
};

/**
 * Helper: Get best season
 */
function getBestSeason(date) {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'fall';
  return 'winter';
}