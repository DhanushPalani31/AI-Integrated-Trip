import axios from 'axios';

/**
 * Route Optimization using OSRM (Open Source Routing Machine)
 * 100% FREE - No API key needed
 * Solves Traveling Salesman Problem for shortest route
 */

class RouteOptimizer {
  constructor() {
    this.osrmURL = 'https://router.project-osrm.org';
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRad(degrees) {
    return degrees * Math.PI / 180;
  }

  /**
   * Get optimized route for multiple waypoints using OSRM Trip service
   * This solves the Traveling Salesman Problem to find shortest route
   */
  async optimizeRoute(waypoints) {
    if (!waypoints || waypoints.length < 2) {
      throw new Error('At least 2 waypoints required');
    }

    try {
      // Format coordinates for OSRM: lon,lat
      const coordinates = waypoints
        .map(wp => `${wp.lon},${wp.lat}`)
        .join(';');

      // Use OSRM Trip service for TSP optimization
      const response = await axios.get(
        `${this.osrmURL}/trip/v1/driving/${coordinates}`,
        {
          params: {
            source: 'first',
            destination: 'last',
            roundtrip: false,
            steps: true,
            geometries: 'geojson',
            overview: 'full'
          }
        }
      );

      if (response.data.code !== 'Ok') {
        throw new Error('OSRM routing failed');
      }

      const trip = response.data.trips[0];
      
      return {
        distance: (trip.distance / 1000).toFixed(2), // Convert to km
        duration: Math.round(trip.duration / 60), // Convert to minutes
        geometry: trip.geometry,
        waypoints: response.data.waypoints.map((wp, idx) => ({
          ...waypoints[wp.waypoint_index],
          order: idx
        })),
        legs: trip.legs.map(leg => ({
          distance: (leg.distance / 1000).toFixed(2),
          duration: Math.round(leg.duration / 60),
          steps: leg.steps.map(step => ({
            instruction: step.maneuver.instruction || this.getInstructionText(step.maneuver),
            distance: (step.distance / 1000).toFixed(2),
            duration: Math.round(step.duration / 60)
          }))
        }))
      };
    } catch (error) {
      console.error('OSRM Optimization Error:', error.message);
      // Fallback to simple nearest neighbor algorithm
      return this.nearestNeighborRoute(waypoints);
    }
  }

  /**
   * Fallback: Simple nearest neighbor algorithm for route optimization
   */
  nearestNeighborRoute(waypoints) {
    if (waypoints.length < 2) return null;

    const visited = new Set();
    const route = [waypoints[0]];
    visited.add(0);

    let current = 0;
    let totalDistance = 0;

    while (visited.size < waypoints.length) {
      let nearestIdx = -1;
      let nearestDist = Infinity;

      for (let i = 0; i < waypoints.length; i++) {
        if (!visited.has(i)) {
          const dist = this.calculateDistance(
            waypoints[current].lat,
            waypoints[current].lon,
            waypoints[i].lat,
            waypoints[i].lon
          );

          if (dist < nearestDist) {
            nearestDist = dist;
            nearestIdx = i;
          }
        }
      }

      if (nearestIdx !== -1) {
        route.push(waypoints[nearestIdx]);
        visited.add(nearestIdx);
        totalDistance += nearestDist;
        current = nearestIdx;
      }
    }

    return {
      distance: totalDistance.toFixed(2),
      duration: Math.round((totalDistance / 50) * 60), // Estimate: 50km/h avg speed
      waypoints: route.map((wp, idx) => ({ ...wp, order: idx })),
      geometry: {
        type: 'LineString',
        coordinates: route.map(wp => [wp.lon, wp.lat])
      },
      legs: []
    };
  }

  /**
   * Get route between two specific points
   */
  async getRoute(startLat, startLon, endLat, endLon) {
    try {
      const response = await axios.get(
        `${this.osrmURL}/route/v1/driving/${startLon},${startLat};${endLon},${endLat}`,
        {
          params: {
            overview: 'full',
            geometries: 'geojson',
            steps: true
          }
        }
      );

      if (response.data.code !== 'Ok') {
        throw new Error('Route not found');
      }

      const route = response.data.routes[0];
      
      return {
        distance: (route.distance / 1000).toFixed(2),
        duration: Math.round(route.duration / 60),
        geometry: route.geometry
      };
    } catch (error) {
      console.error('OSRM Route Error:', error.message);
      
      // Fallback: straight line distance
      const distance = this.calculateDistance(startLat, startLon, endLat, endLon);
      return {
        distance: distance.toFixed(2),
        duration: Math.round((distance / 50) * 60),
        geometry: {
          type: 'LineString',
          coordinates: [[startLon, startLat], [endLon, endLat]]
        }
      };
    }
  }

  /**
   * Get instruction text from maneuver
   */
  getInstructionText(maneuver) {
    const type = maneuver.type;
    const modifier = maneuver.modifier;
    
    const instructions = {
      'turn': `Turn ${modifier}`,
      'new name': 'Continue',
      'depart': 'Depart',
      'arrive': 'Arrive',
      'merge': 'Merge',
      'roundabout': 'Take roundabout',
      'fork': `Take ${modifier} fork`,
      'end of road': `At end of road, turn ${modifier}`
    };

    return instructions[type] || 'Continue';
  }

  /**
   * Distribute places across days optimally
   */
  distributePlacesByDays(places, days) {
    const placesPerDay = Math.ceil(places.length / days);
    const distribution = [];

    for (let i = 0; i < days; i++) {
      const start = i * placesPerDay;
      const end = Math.min(start + placesPerDay, places.length);
      distribution.push(places.slice(start, end));
    }

    return distribution;
  }
}

export default new RouteOptimizer();