import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Star, Navigation } from 'lucide-react';
import RoutePolyline from './RoutePolyline';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (color, number) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ">
        <span style="
          color: white;
          font-weight: bold;
          font-size: 14px;
          transform: rotate(45deg);
        ">${number}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

// Component to update map view
const MapUpdater = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  
  return null;
};

const InteractiveMap = ({ 
  center = [51.505, -0.09], 
  zoom = 13, 
  places = [], 
  route = null,
  height = '400px',
  showRoute = true,
  onMarkerClick = null
}) => {
  return (
    <div style={{ height, width: '100%' }} className="rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapUpdater center={center} zoom={zoom} />
        
        {/* Map Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Route Polyline */}
        {showRoute && route && <RoutePolyline route={route} />}

        {/* Place Markers */}
        {places.map((place, index) => {
          const position = [place.coordinates?.lat || place.lat, place.coordinates?.lon || place.lon];
          const markerColor = place.type === 'restaurant' ? '#f59e0b' : 
                             place.type === 'hotel' ? '#3b82f6' : '#10b981';
          
          return (
            <Marker 
              key={index} 
              position={position}
              icon={createCustomIcon(markerColor, index + 1)}
              eventHandlers={{
                click: () => onMarkerClick && onMarkerClick(place)
              }}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-gray-900 mb-1">{place.name}</h3>
                  {place.type && (
                    <p className="text-xs text-gray-600 capitalize mb-2">{place.type}</p>
                  )}
                  {place.address && (
                    <p className="text-xs text-gray-600 mb-2">{place.address}</p>
                  )}
                  {place.rating && (
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-semibold">{place.rating.toFixed(1)}</span>
                    </div>
                  )}
                  {place.cuisine && (
                    <p className="text-xs text-blue-600">Cuisine: {place.cuisine}</p>
                  )}
                  {place.distance && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                      <Navigation className="w-3 h-3" />
                      <span>{place.distance} km away</span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;