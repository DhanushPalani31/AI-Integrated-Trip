import { Star, MapPin, Clock, Phone, Globe, Navigation } from 'lucide-react';

const PlaceCard = ({ place, index, onClick }) => {
  const getTypeColor = (type) => {
    switch (type) {
      case 'restaurant':
        return 'text-orange-600 bg-orange-50';
      case 'hotel':
        return 'text-blue-600 bg-blue-50';
      case 'attraction':
        return 'text-green-600 bg-green-50';
      case 'cafe':
        return 'text-amber-600 bg-amber-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'restaurant':
        return '🍽️';
      case 'hotel':
        return '🏨';
      case 'attraction':
        return '🎯';
      case 'cafe':
        return '☕';
      default:
        return '📍';
    }
  };

  return (
    <div 
      className="bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => onClick && onClick(place)}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3 flex-1">
            {index !== undefined && (
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                {index + 1}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">{place.name}</h3>
              {place.type && (
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(place.type)}`}>
                  <span>{getTypeIcon(place.type)}</span>
                  <span className="capitalize">{place.type}</span>
                </span>
              )}
            </div>
          </div>

          {/* Rating */}
          {place.rating && (
            <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="font-bold text-gray-900">{place.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-2">
          {place.address && (
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-400" />
              <span className="line-clamp-2">{place.address}</span>
            </div>
          )}

          {place.cuisine && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">Cuisine:</span>
              <span className="text-blue-600 font-medium capitalize">{place.cuisine}</span>
            </div>
          )}

          {place.stars && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">Rating:</span>
              <span className="text-yellow-600 font-medium">{'⭐'.repeat(Math.round(place.stars))}</span>
            </div>
          )}

          {place.openingHours && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>{place.openingHours}</span>
            </div>
          )}

          {place.phone && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" />
              <a href={`tel:${place.phone}`} className="text-blue-600 hover:underline">
                {place.phone}
              </a>
            </div>
          )}

          {place.website && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="w-4 h-4 text-gray-400" />
              <a 
                href={place.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline truncate"
              >
                Visit Website
              </a>
            </div>
          )}

          {place.distance && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Navigation className="w-4 h-4 text-gray-400" />
              <span>{place.distance} km away</span>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="flex flex-wrap gap-2 mt-3">
          {place.wheelchair && (
            <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full">
              ♿ Wheelchair Accessible
            </span>
          )}
          {place.internet && (
            <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
              📶 WiFi Available
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;