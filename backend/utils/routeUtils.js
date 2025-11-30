import { calculateDistance } from './distanceCalculator.js';

/**
 * Route Utilities
 * Helper functions for route processing and optimization
 */

/**
 * Validate waypoints array
 */
export const validateWaypoints = (waypoints) => {
  if (!Array.isArray(waypoints)) {
    throw new Error('Waypoints must be an array');
  }

  if (waypoints.length < 2) {
    throw new Error('At least 2 waypoints are required');
  }

  waypoints.forEach((wp, index) => {
    if (!wp.lat || !wp.lon) {
      throw new Error(`Waypoint ${index} missing coordinates`);
    }

    if (isNaN(wp.lat) || isNaN(wp.lon)) {
      throw new Error(`Waypoint ${index} has invalid coordinates`);
    }

    if (wp.lat < -90 || wp.lat > 90) {
      throw new Error(`Waypoint ${index} latitude out of range`);
    }

    if (wp.lon < -180 || wp.lon > 180) {
      throw new Error(`Waypoint ${index} longitude out of range`);
    }
  });

  return true;
};

/**
 * Remove duplicate waypoints
 */
export const removeDuplicates = (waypoints, threshold = 0.01) => {
  const unique = [];
  
  waypoints.forEach(wp => {
    const isDuplicate = unique.some(u => 
      calculateDistance(u.lat, u.lon, wp.lat, wp.lon) < threshold
    );
    
    if (!isDuplicate) {
      unique.push(wp);
    }
  });
  
  return unique;
};

/**
 * Sort waypoints by proximity (greedy nearest neighbor)
 */
export const sortByProximity = (waypoints, startIndex = 0) => {
  if (waypoints.length <= 1) return waypoints;
  
  const sorted = [waypoints[startIndex]];
  const remaining = [...waypoints];
  remaining.splice(startIndex, 1);
  
  while (remaining.length > 0) {
    const current = sorted[sorted.length - 1];
    let nearestIndex = 0;
    let minDistance = Infinity;
    
    remaining.forEach((wp, index) => {
      const distance = calculateDistance(current.lat, current.lon, wp.lat, wp.lon);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });
    
    sorted.push(remaining[nearestIndex]);
    remaining.splice(nearestIndex, 1);
  }
  
  return sorted;
};

/**
 * Split waypoints into chunks for multi-day trips
 */
export const splitIntoChunks = (waypoints, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < waypoints.length; i += chunkSize) {
    chunks.push(waypoints.slice(i, i + chunkSize));
  }
  return chunks;
};

/**
 * Calculate optimal chunk size based on total waypoints and days
 */
export const calculateChunkSize = (totalWaypoints, days) => {
  return Math.ceil(totalWaypoints / days);
};

/**
 * Balance waypoints across days (more even distribution)
 */
export const balanceAcrossDays = (waypoints, days) => {
  if (days <= 0 || waypoints.length === 0) return [];
  
  const perDay = Math.floor(waypoints.length / days);
  const remainder = waypoints.length % days;
  
  const balanced = [];
  let startIndex = 0;
  
  for (let i = 0; i < days; i++) {
    const count = perDay + (i < remainder ? 1 : 0);
    balanced.push(waypoints.slice(startIndex, startIndex + count));
    startIndex += count;
  }
  
  return balanced;
};

/**
 * Calculate statistics for a route
 */
export const calculateRouteStats = (waypoints) => {
  if (!waypoints || waypoints.length < 2) {
    return {
      totalDistance: 0,
      averageDistance: 0,
      minDistance: 0,
      maxDistance: 0,
      totalPoints: waypoints?.length || 0
    };
  }
  
  let totalDistance = 0;
  let minDistance = Infinity;
  let maxDistance = 0;
  
  for (let i = 0; i < waypoints.length - 1; i++) {
    const distance = calculateDistance(
      waypoints[i].lat,
      waypoints[i].lon,
      waypoints[i + 1].lat,
      waypoints[i + 1].lon
    );
    
    totalDistance += distance;
    minDistance = Math.min(minDistance, distance);
    maxDistance = Math.max(maxDistance, distance);
  }
  
  return {
    totalDistance: parseFloat(totalDistance.toFixed(2)),
    averageDistance: parseFloat((totalDistance / (waypoints.length - 1)).toFixed(2)),
    minDistance: parseFloat(minDistance.toFixed(2)),
    maxDistance: parseFloat(maxDistance.toFixed(2)),
    totalPoints: waypoints.length
  };
};

/**
 * Convert route geometry to simplified format
 */
export const simplifyGeometry = (geometry, tolerance = 0.0001) => {
  if (!geometry || !geometry.coordinates || geometry.coordinates.length === 0) {
    return geometry;
  }
  
  // Simple Douglas-Peucker algorithm implementation
  const simplified = [geometry.coordinates[0]];
  let lastPoint = geometry.coordinates[0];
  
  for (let i = 1; i < geometry.coordinates.length; i++) {
    const point = geometry.coordinates[i];
    const distance = Math.sqrt(
      Math.pow(point[0] - lastPoint[0], 2) + 
      Math.pow(point[1] - lastPoint[1], 2)
    );
    
    if (distance > tolerance) {
      simplified.push(point);
      lastPoint = point;
    }
  }
  
  // Always include last point
  if (simplified[simplified.length - 1] !== geometry.coordinates[geometry.coordinates.length - 1]) {
    simplified.push(geometry.coordinates[geometry.coordinates.length - 1]);
  }
  
  return {
    ...geometry,
    coordinates: simplified
  };
};

/**
 * Check if route is circular (starts and ends at same location)
 */
export const isCircularRoute = (waypoints, threshold = 1) => {
  if (!waypoints || waypoints.length < 2) return false;
  
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  
  const distance = calculateDistance(first.lat, first.lon, last.lat, last.lon);
  return distance < threshold;
};

/**
 * Add return leg to route (make it circular)
 */
export const makeCircular = (waypoints) => {
  if (!waypoints || waypoints.length === 0) return waypoints;
  
  if (isCircularRoute(waypoints)) return waypoints;
  
  return [...waypoints, waypoints[0]];
};

/**
 * Estimate time for route segment
 */
export const estimateSegmentTime = (distance, mode = 'driving') => {
  const speedMap = {
    driving: 50,    // 50 km/h average
    walking: 5,     // 5 km/h
    cycling: 15,    // 15 km/h
    transit: 30     // 30 km/h average
  };
  
  const speed = speedMap[mode] || speedMap.driving;
  return (distance / speed) * 60; // Return minutes
};

/**
 * Format waypoint for display
 */
export const formatWaypoint = (waypoint, index) => {
  return {
    order: index + 1,
    name: waypoint.name || `Point ${index + 1}`,
    coordinates: {
      lat: parseFloat(waypoint.lat.toFixed(6)),
      lon: parseFloat(waypoint.lon.toFixed(6))
    }
  };
};

export default {
  validateWaypoints,
  removeDuplicates,
  sortByProximity,
  splitIntoChunks,
  calculateChunkSize,
  balanceAcrossDays,
  calculateRouteStats,
  simplifyGeometry,
  isCircularRoute,
  makeCircular,
  estimateSegmentTime,
  formatWaypoint
};