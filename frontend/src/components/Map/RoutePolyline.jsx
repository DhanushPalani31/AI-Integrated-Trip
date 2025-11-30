import { Polyline } from 'react-leaflet';

const RoutePolyline = ({ route, color = '#3b82f6', weight = 4 }) => {
  if (!route) return null;

  // Handle different route formats
  let positions = [];

  // If route has geometry with coordinates (GeoJSON format)
  if (route.geometry && route.geometry.coordinates) {
    // GeoJSON format is [lon, lat], need to convert to [lat, lon] for Leaflet
    positions = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
  }
  // If route has waypoints array
  else if (route.waypoints && Array.isArray(route.waypoints)) {
    positions = route.waypoints.map(wp => [wp.lat, wp.lon]);
  }
  // If route is just an array of coordinates
  else if (Array.isArray(route)) {
    positions = route.map(point => {
      if (Array.isArray(point)) {
        // Could be [lat, lon] or [lon, lat]
        return point.length === 2 ? point : [point[1], point[0]];
      }
      return [point.lat, point.lon];
    });
  }

  // Don't render if no valid positions
  if (!positions || positions.length < 2) {
    console.warn('Invalid route data for polyline');
    return null;
  }

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color: color,
        weight: weight,
        opacity: 0.7,
        lineCap: 'round',
        lineJoin: 'round'
      }}
    />
  );
};

export default RoutePolyline;