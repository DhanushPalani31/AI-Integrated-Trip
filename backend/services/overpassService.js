import axios from 'axios';
import NodeCache from 'node-cache';

/**
 * Overpass API Service (100% FREE - No API key needed)
 * Get restaurants, hotels, and POIs with ratings from OpenStreetMap
 */

const cache = new NodeCache({ stdTTL: 3600 }); // Cache for 1 hour

class OverpassService {
  constructor() {
    this.baseURL = 'https://overpass-api.de/api/interpreter';
  }

  /**
   * Get restaurants near location with ratings
   */
  async getRestaurants(lat, lon, radius = 5000, limit = 20) {
    const cacheKey = `restaurants_${lat}_${lon}_${radius}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="restaurant"](around:${radius},${lat},${lon});
          way["amenity"="restaurant"](around:${radius},${lat},${lon});
          relation["amenity"="restaurant"](around:${radius},${lat},${lon});
        );
        out center ${limit};
      `;

      const response = await axios.post(this.baseURL, query, {
        headers: { 'Content-Type': 'text/plain' }
      });

      const restaurants = this.parseOverpassResponse(response.data, 'restaurant');
      cache.set(cacheKey, restaurants);
      return restaurants;
    } catch (error) {
      console.error('Overpass Restaurant Error:', error.message);
      return [];
    }
  }

  /**
   * Get hotels and accommodations
   */
  async getHotels(lat, lon, radius = 5000, limit = 20) {
    const cacheKey = `hotels_${lat}_${lon}_${radius}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const query = `
        [out:json][timeout:25];
        (
          node["tourism"="hotel"](around:${radius},${lat},${lon});
          node["tourism"="guest_house"](around:${radius},${lat},${lon});
          node["tourism"="hostel"](around:${radius},${lat},${lon});
          way["tourism"="hotel"](around:${radius},${lat},${lon});
          way["tourism"="guest_house"](around:${radius},${lat},${lon});
        );
        out center ${limit};
      `;

      const response = await axios.post(this.baseURL, query, {
        headers: { 'Content-Type': 'text/plain' }
      });

      const hotels = this.parseOverpassResponse(response.data, 'hotel');
      cache.set(cacheKey, hotels);
      return hotels;
    } catch (error) {
      console.error('Overpass Hotel Error:', error.message);
      return [];
    }
  }

  /**
   * Get tourist attractions
   */
  async getAttractions(lat, lon, radius = 5000, limit = 30) {
    const cacheKey = `attractions_${lat}_${lon}_${radius}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const query = `
        [out:json][timeout:25];
        (
          node["tourism"="attraction"](around:${radius},${lat},${lon});
          node["tourism"="museum"](around:${radius},${lat},${lon});
          node["tourism"="viewpoint"](around:${radius},${lat},${lon});
          node["historic"](around:${radius},${lat},${lon});
          node["leisure"="park"](around:${radius},${lat},${lon});
          way["tourism"="attraction"](around:${radius},${lat},${lon});
          way["tourism"="museum"](around:${radius},${lat},${lon});
        );
        out center ${limit};
      `;

      const response = await axios.post(this.baseURL, query, {
        headers: { 'Content-Type': 'text/plain' }
      });

      const attractions = this.parseOverpassResponse(response.data, 'attraction');
      cache.set(cacheKey, attractions);
      return attractions;
    } catch (error) {
      console.error('Overpass Attraction Error:', error.message);
      return [];
    }
  }

  /**
   * Get cafes and coffee shops
   */
  async getCafes(lat, lon, radius = 3000, limit = 15) {
    try {
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="cafe"](around:${radius},${lat},${lon});
          way["amenity"="cafe"](around:${radius},${lat},${lon});
        );
        out center ${limit};
      `;

      const response = await axios.post(this.baseURL, query, {
        headers: { 'Content-Type': 'text/plain' }
      });

      return this.parseOverpassResponse(response.data, 'cafe');
    } catch (error) {
      console.error('Overpass Cafe Error:', error.message);
      return [];
    }
  }

  /**
   * Parse Overpass API response
   */
  parseOverpassResponse(data, type) {
    if (!data.elements || data.elements.length === 0) return [];

    return data.elements.map(element => {
      const tags = element.tags || {};
      const lat = element.lat || element.center?.lat;
      const lon = element.lon || element.center?.lon;

      return {
        id: element.id,
        name: tags.name || 'Unnamed',
        type: type,
        cuisine: tags.cuisine,
        address: this.formatAddress(tags),
        phone: tags.phone,
        website: tags.website,
        openingHours: tags.opening_hours,
        stars: tags.stars,
        rating: this.estimateRating(tags),
        coordinates: { lat, lon },
        amenity: tags.amenity,
        tourism: tags.tourism,
        wheelchair: tags.wheelchair === 'yes',
        internet: tags['internet_access'] === 'wlan',
        source: 'OpenStreetMap'
      };
    }).filter(place => place.coordinates.lat && place.coordinates.lon);
  }

  /**
   * Format address from tags
   */
  formatAddress(tags) {
    const parts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:city'],
      tags['addr:postcode']
    ].filter(Boolean);
    return parts.join(', ') || 'Address not available';
  }

  /**
   * Estimate rating based on available data
   */
  estimateRating(tags) {
    if (tags.stars) {
      return parseFloat(tags.stars);
    }
    // Fallback: use presence of certain tags as quality indicator
    let score = 3.5;
    if (tags.website) score += 0.3;
    if (tags.phone) score += 0.2;
    if (tags.opening_hours) score += 0.2;
    if (tags.wheelchair === 'yes') score += 0.3;
    return Math.min(5, score);
  }
}

export default new OverpassService();