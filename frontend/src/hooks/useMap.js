import { useState, useCallback } from 'react';

/**
 * Custom hook for map interactions
 */
export const useMap = (initialCenter = [51.505, -0.09], initialZoom = 13) => {
  const [center, setCenter] = useState(initialCenter);
  const [zoom, setZoom] = useState(initialZoom);
  const [selectedMarker, setSelectedMarker] = useState(null);

  // Update map center
  const updateCenter = useCallback((lat, lon) => {
    setCenter([lat, lon]);
  }, []);

  // Update map zoom
  const updateZoom = useCallback((newZoom) => {
    setZoom(newZoom);
  }, []);

  // Fit map to show all markers
  const fitBounds = useCallback((places) => {
    if (!places || places.length === 0) return;

    const lats = places.map(p => p.coordinates?.lat || p.lat);
    const lons = places.map(p => p.coordinates?.lon || p.lon);

    const avgLat = lats.reduce((a, b) => a + b, 0) / lats.length;
    const avgLon = lons.reduce((a, b) => a + b, 0) / lons.length;

    setCenter([avgLat, avgLon]);

    // Calculate appropriate zoom level based on bounds
    const latDiff = Math.max(...lats) - Math.min(...lats);
    const lonDiff = Math.max(...lons) - Math.min(...lons);
    const maxDiff = Math.max(latDiff, lonDiff);

    let newZoom = 13;
    if (maxDiff > 1) newZoom = 10;
    else if (maxDiff > 0.5) newZoom = 11;
    else if (maxDiff > 0.1) newZoom = 12;
    else if (maxDiff > 0.05) newZoom = 13;
    else newZoom = 14;

    setZoom(newZoom);
  }, []);

  // Handle marker selection
  const selectMarker = useCallback((marker) => {
    setSelectedMarker(marker);
  }, []);

  // Reset map to initial state
  const resetMap = useCallback(() => {
    setCenter(initialCenter);
    setZoom(initialZoom);
    setSelectedMarker(null);
  }, [initialCenter, initialZoom]);

  return {
    center,
    zoom,
    selectedMarker,
    updateCenter,
    updateZoom,
    fitBounds,
    selectMarker,
    resetMap
  };
};

export default useMap;