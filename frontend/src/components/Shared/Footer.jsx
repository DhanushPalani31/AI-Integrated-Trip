import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4">TripOptimizer AI</h3>
            <p className="text-gray-400 text-sm">
              AI-powered trip planner with shortest route optimization using 100% FREE APIs.
            </p>
          </div>

          {/* Free APIs Used */}
          <div>
            <h3 className="text-lg font-bold mb-4">Powered By FREE APIs</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>• OpenStreetMap (Geocoding)</li>
              <li>• Overpass API (Places)</li>
              <li>• OSRM (Route Optimization)</li>
              <li>• Leaflet.js (Maps)</li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-bold mb-4">Features</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>✓ Shortest Route Planning</li>
              <li>✓ Best Rated Restaurants</li>
              <li>✓ Top Hotels by Reviews</li>
              <li>✓ Tourist Attractions</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm flex items-center justify-center">
            Made with <Heart className="w-4 h-4 text-red-500 mx-1" /> using FREE APIs only - No Credit Card Required
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;