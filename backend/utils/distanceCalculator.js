/**
 * Distance Calculator Utilities
 * Using Haversine formula for calculating distances between coordinates
 */

/**
 * Convert degrees to radians
 */
export const toRadians = (degrees) => {
  return degrees * Math.PI / 180;
};

/**
 * Convert radians to degrees
 */
export const toDegrees = (radians) => {
  return radians * 180 / Math.PI;
};

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // Distance in km
};

/**
 * Calculate distance in miles
 */
export const calculateDistanceMiles = (lat1, lon1, lat2, lon2) => {
  const km = calculateDistance(lat1, lon1, lat2, lon2);
  return km * 0.621371; // Convert to miles
};

/**
 * Calculate bearing (direction) between two points
 * Returns bearing in degrees (0-360)
 */
export const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const dLon = toRadians(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRadians(lat2));
  const x = Math.cos(toRadians(lat1)) * Math.sin(toRadians(lat2)) -
            Math.sin(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.cos(dLon);
  
  const bearing = Math.atan2(y, x);
  return (toDegrees(bearing) + 360) % 360;
};

/**
 * Get compass direction from bearing
 */
export const getCompassDirection = (bearing) => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
};

/**
 * Calculate total distance for a route (array of points)
 */
export const calculateRouteDistance = (points) => {
  if (!points || points.length < 2) return 0;
  
  let totalDistance = 0;
  
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    
    const lat1 = p1.lat || p1.coordinates?.lat;
    const lon1 = p1.lon || p1.coordinates?.lon;
    const lat2 = p2.lat || p2.coordinates?.lat;
    const lon2 = p2.lon || p2.coordinates?.lon;
    
    if (lat1 && lon1 && lat2 && lon2) {
      totalDistance += calculateDistance(lat1, lon1, lat2, lon2);
    }
  }
  
  return totalDistance;
};

/**
 * Find nearest point from a location
 */
export const findNearest = (fromLat, fromLon, points) => {
  if (!points || points.length === 0) return null;
  
  let nearest = null;
  let minDistance = Infinity;
  
  points.forEach((point, index) => {
    const lat = point.lat || point.coordinates?.lat;
    const lon = point.lon || point.coordinates?.lon;
    
    if (lat && lon) {
      const distance = calculateDistance(fromLat, fromLon, lat, lon);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = { ...point, distance, index };
      }
    }
  });
  
  return nearest;
};

/**
 * Check if point is within radius of center point
 */
export const isWithinRadius = (centerLat, centerLon, pointLat, pointLon, radiusKm) => {
  const distance = calculateDistance(centerLat, centerLon, pointLat, pointLon);
  return distance <= radiusKm;
};

/**
 * Get bounding box for a center point and radius
 */
export const getBoundingBox = (centerLat, centerLon, radiusKm) => {
  const R = 6371; // Earth's radius in km
  
  const latDiff = toDegrees(radiusKm / R);
  const lonDiff = toDegrees(radiusKm / R / Math.cos(toRadians(centerLat)));
  
  return {
    minLat: centerLat - latDiff,
    maxLat: centerLat + latDiff,
    minLon: centerLon - lonDiff,
    maxLon: centerLon + lonDiff
  };
};

/**
 * Calculate center point (centroid) of multiple coordinates
 */
export const calculateCentroid = (points) => {
  if (!points || points.length === 0) return null;
  
  let totalLat = 0;
  let totalLon = 0;
  let count = 0;
  
  points.forEach(point => {
    const lat = point.lat || point.coordinates?.lat;
    const lon = point.lon || point.coordinates?.lon;
    
    if (lat && lon) {
      totalLat += lat;
      totalLon += lon;
      count++;
    }
  });
  
  if (count === 0) return null;
  
  return {
    lat: totalLat / count,
    lon: totalLon / count
  };
};

/**
 * Format distance for display
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(2)} km`;
};

/**
 * Estimate travel time based on distance
 * Assumes average speed of 50 km/h
 */
export const estimateTravelTime = (distanceKm, speedKmh = 50) => {
  const hours = distanceKm / speedKmh;
  const minutes = Math.round(hours * 60);
  
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}min` : `${hrs}h`;
};

export default {
  toRadians,
  toDegrees,
  calculateDistance,
  calculateDistanceMiles,
  calculateBearing,
  getCompassDirection,
  calculateRouteDistance,
  findNearest,
  isWithinRadius,
  getBoundingBox,
  calculateCentroid,
  formatDistance,
  estimateTravelTime
};