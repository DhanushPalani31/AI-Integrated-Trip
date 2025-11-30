import { Link, useLocation } from 'react-router-dom';
import { MapPin, PlusCircle, List } from 'lucide-react';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <MapPin className="w-8 h-8 text-blue-600 group-hover:text-blue-700 transition-colors" />
            <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              TripOptimizer AI
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex space-x-1">
            <Link
              to="/plan"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isActive('/plan')
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
              }`}
            >
              <PlusCircle className="w-5 h-5" />
              <span>Plan Trip</span>
            </Link>

            <Link
              to="/trips"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                isActive('/trips')
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
              }`}
            >
              <List className="w-5 h-5" />
              <span>My Trips</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;