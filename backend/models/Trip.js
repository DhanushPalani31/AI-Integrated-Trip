import mongoose from 'mongoose';

const placeSchema = new mongoose.Schema({
  name: String,
  type: String,
  address: String,
  rating: Number,
  reviews: Number,
  coordinates: {
    lat: Number,
    lon: Number
  },
  openingHours: String,
  priceLevel: String,
  image: String,
  visitDuration: Number // in minutes
});

const dayItinerarySchema = new mongoose.Schema({
  day: Number,
  date: Date,
  places: [placeSchema],
  totalDistance: Number,
  estimatedTime: Number,
  route: {
    type: mongoose.Schema.Types.Mixed // GeoJSON or coordinates array
  }
});

const tripSchema = new mongoose.Schema({
  destination: {
    type: String,
    required: true
  },
  destinationCoords: {
    lat: Number,
    lon: Number
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  travelers: {
    type: Number,
    default: 1
  },
  budget: {
    type: String,
    enum: ['budget', 'moderate', 'luxury'],
    default: 'moderate'
  },
  interests: [String],
  
  // Trip results
  itinerary: [dayItinerarySchema],
  restaurants: [placeSchema],
  hotels: [placeSchema],
  attractions: [placeSchema],
  
  optimizedRoute: {
    totalDistance: Number,
    totalTime: Number,
    waypoints: [{
      lat: Number,
      lon: Number,
      name: String
    }]
  },
  
  aiSuggestions: {
    tips: [String],
    warnings: [String],
    bestTimeToVisit: String,
    weatherForecast: mongoose.Schema.Types.Mixed
  },
  
  userId: {
    type: String,
    default: 'guest'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
tripSchema.index({ destination: 1 });
tripSchema.index({ userId: 1, createdAt: -1 });

const Trip = mongoose.model('Trip', tripSchema);

export default Trip;