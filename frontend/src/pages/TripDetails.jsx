import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Star, Navigation, Clock, MapPin, Utensils, Hotel, ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import tripService from '../services/tripService';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const fetchTrip = async () => {
    try {
      setLoading(true);
      const response = await tripService.getTripById(id);
      if (response.success) {
        setTrip(response.trip);
      }
    } catch (error) {
      console.error('Failed to fetch trip:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Trip not found</p>
          <button
            onClick={() => navigate('/trips')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Trips
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => navigate('/trips')}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Trips
          </button>
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{trip.destination}</h1>
              <p className="text-gray-600 mt-2">
                {format(new Date(trip.startDate), 'MMM dd, yyyy')} - {format(new Date(trip.endDate), 'MMM dd, yyyy')}
              </p>
              <div className="flex gap-4 mt-2 text-sm text-gray-600">
                <span>{trip.days} days</span>
                <span>•</span>
                <span>{trip.travelers} travelers</span>
                <span>•</span>
                <span className="capitalize">{trip.budget} budget</span>
              </div>
            </div>
            
            {trip.optimizedRoute && (
              <div className="bg-blue-50 px-4 py-3 rounded-lg">
                <p className="text-sm text-gray-600">Total Distance</p>
                <p className="text-2xl font-bold text-blue-600">{trip.optimizedRoute.totalDistance} km</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="h-96">
        <MapContainer
          center={[trip.destinationCoords.lat, trip.destinationCoords.lon]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          
          {/* Route polyline */}
          {trip.optimizedRoute?.geometry?.coordinates && (
            <Polyline
              positions={trip.optimizedRoute.geometry.coordinates.map(coord => [coord[1], coord[0]])}
              color="blue"
              weight={3}
            />
          )}
          
          {/* Attraction markers */}
          {trip.attractions?.slice(0, 10).map((place, idx) => (
            <Marker
              key={idx}
              position={[place.coordinates.lat, place.coordinates.lon]}
            >
              <Popup>
                <div className="p-2">
                  <p className="font-semibold">{place.name}</p>
                  <p className="text-sm text-gray-600">{place.type}</p>
                  {place.rating && (
                    <div className="flex items-center mt-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm ml-1">{place.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b">
            {['itinerary', 'restaurants', 'hotels'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 font-medium transition-colors ${
                  activeTab === tab
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Itinerary Tab */}
            {activeTab === 'itinerary' && (
              <div className="space-y-6">
                {trip.itinerary && trip.itinerary.length > 0 ? (
                  trip.itinerary.map((day, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-900">
                          Day {day.day} - {format(new Date(day.date), 'MMMM dd, yyyy')}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Navigation className="w-4 h-4 mr-1" />
                            {day.totalDistance} km
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {day.estimatedTime} min
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {day.places.map((place, placeIdx) => (
                          <div key={placeIdx} className="flex items-start gap-4 bg-gray-50 p-3 rounded-lg">
                            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
                              {placeIdx + 1}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{place.name}</h4>
                              <p className="text-sm text-gray-600">{place.address}</p>
                              {place.rating && (
                                <div className="flex items-center mt-1">
                                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                  <span className="text-sm ml-1">{place.rating.toFixed(1)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No itinerary available</p>
                )}
              </div>
            )}

            {/* Restaurants Tab */}
            {activeTab === 'restaurants' && (
              <div className="grid md:grid-cols-2 gap-4">
                {trip.restaurants?.map((restaurant, idx) => (
                  <div key={idx} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <Utensils className="w-6 h-6 text-orange-500 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{restaurant.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{restaurant.address}</p>
                        {restaurant.cuisine && (
                          <p className="text-sm text-blue-600 mt-1">Cuisine: {restaurant.cuisine}</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm ml-1 font-medium">{restaurant.rating.toFixed(1)}</span>
                          </div>
                          {restaurant.openingHours && (
                            <p className="text-xs text-gray-500">{restaurant.openingHours}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Hotels Tab */}
            {activeTab === 'hotels' && (
              <div className="grid md:grid-cols-2 gap-4">
                {trip.hotels?.map((hotel, idx) => (
                  <div key={idx} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <Hotel className="w-6 h-6 text-blue-500 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{hotel.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{hotel.address}</p>
                        {hotel.stars && (
                          <p className="text-sm text-blue-600 mt-1">★ {hotel.stars} stars</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm ml-1 font-medium">{hotel.rating.toFixed(1)}</span>
                          </div>
                          {hotel.phone && (
                            <p className="text-xs text-gray-500">{hotel.phone}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetails;