import axios from 'axios';
import NodeCache from 'node-cache';

/**
 * OpenTripMap Service (FREE - Get API key at https://opentripmap.io/profile)
 * Provides tourist attractions, landmarks, and points of interest
 */

const cache = new NodeCache({ stdTTL: 3600 }); // Cache for 1 hour

class OpenTripMapService {
  constructor() {
    this.apiKey = process.env.OPENTRIPMAP_API_KEY;
    this.baseURL = 'https://api.opentripmap.com/0.1/en/places';
  }

  /**
   * Get tourist attractions near location
   */
  async getAttractions(lat, lon, radius = 5000, limit = 30) {
    if (!this.apiKey) {
      console.log('⚠️ OpenTripMap API key not set, skipping...');
      return [];
    }

    const cacheKey = `otm_attractions_${lat}_${lon}_${radius}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      // Convert radius from meters to km
      const radiusKm = radius / 1000;

      // Get places by radius
      const response = await axios.get(`${this.baseURL}/radius`, {
        params: {
          apikey: this.apiKey,
          lat,
          lon,
          radius: radiusKm,
          limit,
          kinds: 'interesting_places,tourist_facilities,museums,theatres,architecture,historic,monuments,cultural,natural'
        }
      });

      if (!response.data || !response.data.features) {
        return [];
      }

      // Get detailed info for each place
      const places = await Promise.all(
        response.data.features.slice(0, limit).map(async (feature) => {
          try {
            const details = await this.getPlaceDetails(feature.properties.xid);
            return this.formatPlace(feature, details);
          } catch (error) {
            return this.formatPlace(feature, null);
          }
        })
      );

      const filteredPlaces = places.filter(p => p !== null);
      cache.set(cacheKey, filteredPlaces);
      
      return filteredPlaces;
    } catch (error) {
      console.error('OpenTripMap Error:', error.message);
      return [];
    }
  }

  /**
   * Get detailed information about a place
   */
  async getPlaceDetails(xid) {
    if (!this.apiKey || !xid) return null;

    try {
      const response = await axios.get(`${this.baseURL}/xid/${xid}`, {
        params: { apikey: this.apiKey }
      });

      return response.data;
    } catch (error) {
      console.error('OpenTripMap Details Error:', error.message);
      return null;
    }
  }

  /**
   * Search places by name
   */
  async searchByName(query, lat, lon) {
    if (!this.apiKey) return [];

    try {
      const response = await axios.get(`${this.baseURL}/autosuggest`, {
        params: {
          apikey: this.apiKey,
          name: query,
          lat,
          lon,
          radius: 50000, // 50km search radius
          limit: 10
        }
      });

      return response.data.features || [];
    } catch (error) {
      console.error('OpenTripMap Search Error:', error.message);
      return [];
    }
  }

  /**
   * Format place data
   */
  formatPlace(feature, details) {
    if (!feature || !feature.properties) return null;

    const props = feature.properties;
    const coords = feature.geometry.coordinates;

    // Calculate rating based on available data
    let rating = 3.5; // Base rating
    if (details) {
      if (details.rate > 0) rating = Math.min(5, details.rate / 2); // Convert from 0-10 to 0-5
      if (details.wikipedia) rating += 0.3;
      if (details.image) rating += 0.2;
    }
    if (props.kinds?.includes('important')) rating += 0.5;

    return {
      id: props.xid,
      name: props.name || 'Unnamed Place',
      type: 'attraction',
      coordinates: {
        lat: coords[1],
        lon: coords[0]
      },
      address: details?.address?.city || details?.address?.country || 'Address not available',
      rating: Math.min(5, rating),
      description: details?.wikipedia_extracts?.text || details?.info?.descr || '',
      categories: props.kinds?.split(',') || [],
      image: details?.preview?.source || details?.image,
      wikipedia: details?.wikipedia,
      website: details?.otm,
      source: 'OpenTripMap'
    };
  }

  /**
   * Get places by category
   */
  async getPlacesByCategory(lat, lon, category, radius = 5000, limit = 20) {
    if (!this.apiKey) return [];

    const categoryMap = {
      museums: 'museums',
      historic: 'historic,monuments',
      nature: 'natural',
      cultural: 'cultural,theatres',
      architecture: 'architecture',
      viewpoints: 'interesting_places'
    };

    const kinds = categoryMap[category] || category;
    const radiusKm = radius / 1000;

    try {
      const response = await axios.get(`${this.baseURL}/radius`, {
        params: {
          apikey: this.apiKey,
          lat,
          lon,
          radius: radiusKm,
          limit,
          kinds
        }
      });

      if (!response.data || !response.data.features) return [];

      return response.data.features.map(feature => this.formatPlace(feature, null));
    } catch (error) {
      console.error('OpenTripMap Category Error:', error.message);
      return [];
    }
  }
}

export default new OpenTripMapService();