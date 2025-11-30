import axios from 'axios';

/**
 * OpenStreetMap Nominatim Service (100% FREE - No API key needed)
 * Used for geocoding: converting addresses to coordinates
 */

class OpenStreetMapService {
  constructor() {
    this.baseURL = 'https://nominatim.openstreetmap.org';
    this.userAgent = 'AI-Trip-Planner/1.0';
  }

  /**
   * Search for a location and get coordinates
   */
  async geocode(locationName) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          q: locationName,
          format: 'json',
          limit: 5,
          addressdetails: 1
        },
        headers: {
          'User-Agent': this.userAgent
        }
      });

      if (response.data && response.data.length > 0) {
        return response.data.map(place => ({
          name: place.display_name,
          lat: parseFloat(place.lat),
          lon: parseFloat(place.lon),
          type: place.type,
          importance: place.importance,
          boundingBox: place.boundingbox
        }));
      }

      return [];
    } catch (error) {
      console.error('OSM Geocoding Error:', error.message);
      throw new Error('Failed to geocode location');
    }
  }

  /**
   * Reverse geocode: Get address from coordinates
   */
  async reverseGeocode(lat, lon) {
    try {
      const response = await axios.get(`${this.baseURL}/reverse`, {
        params: {
          lat,
          lon,
          format: 'json'
        },
        headers: {
          'User-Agent': this.userAgent
        }
      });

      return {
        address: response.data.display_name,
        details: response.data.address
      };
    } catch (error) {
      console.error('OSM Reverse Geocoding Error:', error.message);
      throw new Error('Failed to reverse geocode');
    }
  }

  /**
   * Search for places near a location
   */
  async searchNearby(lat, lon, query, radius = 5000) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: {
          q: query,
          lat,
          lon,
          format: 'json',
          limit: 20,
          radius: radius
        },
        headers: {
          'User-Agent': this.userAgent
        }
      });

      return response.data.map(place => ({
        name: place.display_name,
        lat: parseFloat(place.lat),
        lon: parseFloat(place.lon),
        type: place.type,
        class: place.class
      }));
    } catch (error) {
      console.error('OSM Search Error:', error.message);
      return [];
    }
  }
}

export default new OpenStreetMapService();