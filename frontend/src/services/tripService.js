import api from './api';

export const tripService = {
  // Create a new trip
  createTrip: async (tripData) => {
    return api.post('/trips', tripData);
  },

  // Get all trips
  getAllTrips: async (userId = 'guest', limit = 10) => {
    return api.get('/trips', { params: { userId, limit } });
  },

  // Get trip by ID
  getTripById: async (id) => {
    return api.get(`/trips/${id}`);
  },

  // Delete trip
  deleteTrip: async (id) => {
    return api.delete(`/trips/${id}`);
  },

  // Search places
  searchPlaces: async (query, lat = null, lon = null) => {
    return api.get('/places/search', { params: { query, lat, lon } });
  },

  // Get restaurants
  getRestaurants: async (lat, lon, radius = 5000) => {
    return api.get('/places/restaurants', { params: { lat, lon, radius } });
  },

  // Get hotels
  getHotels: async (lat, lon, radius = 5000) => {
    return api.get('/places/hotels', { params: { lat, lon, radius } });
  },

  // Get attractions
  getAttractions: async (lat, lon, radius = 5000) => {
    return api.get('/places/attractions', { params: { lat, lon, radius } });
  },

  // Optimize route
  optimizeRoute: async (waypoints) => {
    return api.post('/routes/optimize', { waypoints });
  },

  // Get route between two points
  getRoute: async (startLat, startLon, endLat, endLon) => {
    return api.get('/routes/route', {
      params: { startLat, startLon, endLat, endLon }
    });
  },

  // Calculate distance
  calculateDistance: async (lat1, lon1, lat2, lon2) => {
    return api.get('/routes/distance', {
      params: { lat1, lon1, lat2, lon2 }
    });
  }
};

export default tripService;