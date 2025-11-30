import { useState } from 'react';
import { MapPin, Search } from 'lucide-react';

const DestinationInput = ({ value, onChange, error, disabled = false }) => {
  const [suggestions] = useState([
    'Paris, France',
    'Tokyo, Japan',
    'New York, USA',
    'London, UK',
    'Rome, Italy',
    'Barcelona, Spain',
    'Dubai, UAE',
    'Singapore',
    'Sydney, Australia',
    'Bangkok, Thailand',
    'Istanbul, Turkey',
    'Amsterdam, Netherlands'
  ]);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    onChange(inputValue);

    if (inputValue.length > 0) {
      const filtered = suggestions.filter(city =>
        city.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion);
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
        <MapPin className="w-5 h-5 text-blue-600" />
        Destination *
      </label>
      
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={() => value.length > 0 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder="e.g., Paris, Tokyo, New York"
          className={`w-full pl-12 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            error 
              ? 'border-red-500 focus:border-red-600' 
              : 'border-gray-200 focus:border-blue-500'
          }`}
          disabled={disabled}
          required
        />
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
      </div>

      {error && (
        <p className="text-red-600 text-sm mt-1">{error}</p>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredSuggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-blue-600" />
              <span className="text-gray-700">{suggestion}</span>
            </button>
          ))}
        </div>
      )}

      {/* Popular Destinations */}
      {!value && (
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-2">Popular destinations:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.slice(0, 6).map((city, index) => (
              <button
                key={index}
                type="button"
                onClick={() => onChange(city)}
                disabled={disabled}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-blue-50 text-gray-700 rounded-full transition-colors"
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DestinationInput;