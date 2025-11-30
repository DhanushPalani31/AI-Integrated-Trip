import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Navigation, Trash2, Eye, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import tripService from '../services/tripService';

const MyTrips = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await tripService.getAllTrips('guest', 20);
      if (response.success) {
        setTrips(response.trips);
      }
    } catch (error) {
      console.error('Failed to fetch trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (tripId) => {
    if (!window.confirm('Are you sure you want to delete this trip?')) {
      return;
    }

    try {
      setDeleting(tripId);
      await tripService.deleteTrip(tripId);
      setTrips(trips.filter(trip => trip._id !== tripId));
    } catch (error) {
      console.error('Failed to delete trip:', error);
      alert('Failed to delete trip');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Trips</h1>
          <p className="text-gray-600">View and manage your planned trips</p>
        </div>

        {/* Trips Grid */}
        {trips.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start planning your first adventure!</p>
            <button
              onClick={() => navigate('/plan')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Plan a Trip
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div
                key={trip._id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white">
                  <h3 className="text-xl font-bold mb-1">{trip.destination}</h3>
                  <div className="flex items-center text-sm text-blue-100">
                    <Calendar className="w-4 h-4 mr-1" />
                    {format(new Date(trip.startDate), 'MMM dd')} - {format(new Date(trip.endDate), 'MMM dd, yyyy')}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  {/* Trip Info */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-600">
                      <Users className="w-4 h-4 mr-1" />
                      {trip.travelers} travelers
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {trip.days} days
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="flex items-center">
                    <span className="text-sm text-gray-600 mr-2">Budget:</span>
                    <span className="capitalize text-sm font-medium text-blue-600">
                      {trip.budget}
                    </span>
                  </div>

                  {/* Route Info */}
                  {trip.optimizedRoute && (
                    <div className="flex items-center bg-gray-50 p-2 rounded">
                      <Navigation className="w-4 h-4 text-blue-600 mr-2" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-600">Total Distance</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {trip.optimizedRoute.totalDistance} km
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t">
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Attractions</p>
                      <p className="text-lg font-bold text-gray-900">
                        {trip.attractions?.length || 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Restaurants</p>
                      <p className="text-lg font-bold text-gray-900">
                        {trip.restaurants?.length || 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Hotels</p>
                      <p className="text-lg font-bold text-gray-900">
                        {trip.hotels?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Footer - Actions */}
                <div className="p-4 bg-gray-50 flex gap-2">
                  <button
                    onClick={() => navigate(`/trip/${trip._id}`)}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={() => handleDelete(trip._id)}
                    disabled={deleting === trip._id}
                    className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    {deleting === trip._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTrips;