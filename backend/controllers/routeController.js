import routeOptimizer from '../services/routeOptimizer.js';

/**
 * Optimize route for multiple waypoints
 */
export const optimizeRoute = async (req, res) => {
  try {
    const { waypoints } = req.body;

    if (!waypoints || !Array.isArray(waypoints) || waypoints.length < 2) {
      return res.status(400).json({ 
        error: 'At least 2 waypoints required',
        example: {
          waypoints: [
            { lat: 28.6139, lon: 77.2090, name: 'Delhi' },
            { lat: 28.5355, lon: 77.3910, name: 'Noida' }
          ]
        }
      });
    }

    const optimizedRoute = await routeOptimizer.optimizeRoute(waypoints);

    res.json({ 
      success: true, 
      route: optimizedRoute 
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Route optimization failed', 
      message: error.message 
    });
  }
};

/**
 * Get route between two points
 */
export const getRoute = async (req, res) => {
  try {
    const { startLat, startLon, endLat, endLon } = req.query;

    if (!startLat || !startLon || !endLat || !endLon) {
      return res.status(400).json({ 
        error: 'Start and end coordinates required' 
      });
    }

    const route = await routeOptimizer.getRoute(
      parseFloat(startLat),
      parseFloat(startLon),
      parseFloat(endLat),
      parseFloat(endLon)
    );

    res.json({ 
      success: true, 
      route 
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to get route', 
      message: error.message 
    });
  }
};

/**
 * Calculate distance between two points
 */
export const calculateDistance = async (req, res) => {
  try {
    const { lat1, lon1, lat2, lon2 } = req.query;

    if (!lat1 || !lon1 || !lat2 || !lon2) {
      return res.status(400).json({ 
        error: 'All coordinates required' 
      });
    }

    const distance = routeOptimizer.calculateDistance(
      parseFloat(lat1),
      parseFloat(lon1),
      parseFloat(lat2),
      parseFloat(lon2)
    );

    res.json({ 
      success: true, 
      distance: distance.toFixed(2),
      unit: 'km'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Distance calculation failed' 
    });
  }
};