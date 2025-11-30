import { Link } from 'react-router-dom';
import { MapPin, Navigation, Utensils, Hotel, Star, Zap, Calendar, TrendingUp } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <Navigation className="w-8 h-8" />,
      title: 'Shortest Route Optimization',
      description: 'AI-powered route planning using TSP algorithm for minimum travel distance',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: 'Top-Rated Places',
      description: 'Restaurants and hotels sorted by ratings, similar to Google Reviews',
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      icon: <Utensils className="w-8 h-8" />,
      title: 'Best Restaurants',
      description: 'Discover highly-rated local cuisine and dining experiences',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      icon: <Hotel className="w-8 h-8" />,
      title: 'Quality Hotels',
      description: 'Find top-rated accommodations that fit your budget',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: 'Tourist Attractions',
      description: 'Popular landmarks, museums, and points of interest',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: '100% FREE APIs',
      description: 'No credit card required, no autopay - completely free to use',
      color: 'bg-pink-100 text-pink-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Plan Your Perfect Trip with AI
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl mb-8 text-blue-100">
              Optimized routes • Top-rated places • Best restaurants • Quality hotels
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/plan"
                className="w-full sm:w-auto bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
              >
                Start Planning Now
              </Link>
              <Link
                to="/trips"
                className="w-full sm:w-auto bg-blue-500 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-400 transition-all border-2 border-white"
              >
                View My Trips
              </Link>
            </div>
            
            {/* Badge */}
            <div className="mt-8 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-2xl">💰</span>
              <span className="text-sm font-medium">100% FREE - No Credit Card Required</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Smart Features for Smarter Travel
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Powered by free APIs - OpenStreetMap, OSRM, Overpass & more
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-100 p-6 rounded-xl hover:shadow-lg hover:border-blue-200 transition-all"
              >
                <div className={`w-16 h-16 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">
              Three simple steps to your perfect trip
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                number: '1',
                title: 'Enter Your Destination',
                description: 'Tell us where you want to go and for how long',
                icon: <MapPin className="w-6 h-6" />
              },
              {
                number: '2',
                title: 'AI Creates Your Plan',
                description: 'Get optimized routes and top-rated recommendations',
                icon: <TrendingUp className="w-6 h-6" />
              },
              {
                number: '3',
                title: 'Enjoy Your Trip',
                description: 'Follow the shortest route and visit the best places',
                icon: <Star className="w-6 h-6" />
              }
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg">
                  {step.number}
                </div>
                <div className="bg-white p-6 rounded-xl border-2 border-gray-100">
                  <div className="flex items-center justify-center mb-2">
                    <div className="text-blue-600">{step.icon}</div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Plan Your Next Adventure?
          </h2>
          <p className="text-lg md:text-xl mb-8 text-blue-100">
            Start planning in minutes with our AI-powered trip planner
          </p>
          <Link
            to="/plan"
            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
          >
            Create Your Trip Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;