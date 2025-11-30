import mongoose from 'mongoose';

/**
 * Place Model
 * For saving favorite places and caching place data
 */

const placeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['restaurant', 'hotel', 'attraction', 'cafe', 'other']
  },
  externalId: {
    type: String,
    sparse: true // Allow multiple documents without this field
  },
  source: {
    type: String,
    enum: ['openstreetmap', 'opentripmap', 'manual'],
    default: 'openstreetmap'
  },
  coordinates: {
    lat: {
      type: Number,
      required: true
    },
    lon: {
      type: Number,
      required: true
    }
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  details: {
    rating: {
      type: Number,
      min: 0,
      max: 5
    },
    reviews: {
      type: Number,
      default: 0
    },
    priceLevel: {
      type: String,
      enum: ['$', '$$', '$$$', '$$$$']
    },
    cuisine: String,
    stars: Number, // For hotels
    amenities: [String],
    openingHours: String,
    description: String,
    images: [String]
  },
  metadata: {
    wheelchair: {
      type: Boolean,
      default: false
    },
    parking: {
      type: Boolean,
      default: false
    },
    wifi: {
      type: Boolean,
      default: false
    },
    outdoorSeating: {
      type: Boolean,
      default: false
    }
  },
  // For caching
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  // User favorites
  savedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  saveCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for geospatial queries
placeSchema.index({ coordinates: '2dsphere' });
placeSchema.index({ type: 1 });
placeSchema.index({ 'details.rating': -1 });
placeSchema.index({ externalId: 1, source: 1 });

// Virtual for full address
placeSchema.virtual('fullAddress').get(function() {
  if (this.address.formatted) return this.address.formatted;
  
  const parts = [
    this.address.street,
    this.address.city,
    this.address.state,
    this.address.postalCode,
    this.address.country
  ].filter(Boolean);
  
  return parts.join(', ') || 'Address not available';
});

// Static method to find nearby places
placeSchema.statics.findNearby = function(lat, lon, maxDistance = 5000, type = null) {
  const query = {
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lon, lat]
        },
        $maxDistance: maxDistance
      }
    }
  };

  if (type) {
    query.type = type;
  }

  return this.find(query).sort({ 'details.rating': -1 });
};

// Method to check if place needs update (cache expired)
placeSchema.methods.needsUpdate = function() {
  const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - this.lastUpdated.getTime() > ONE_WEEK;
};

const Place = mongoose.model('Place', placeSchema);

export default Place;