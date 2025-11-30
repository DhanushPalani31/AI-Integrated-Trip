import mongoose from 'mongoose';

/**
 * User Model
 * For future authentication implementation
 * Currently using guest mode, but this model is ready for JWT auth
 */

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false // Don't return password in queries by default
  },
  avatar: {
    type: String,
    default: null
  },
  preferences: {
    defaultBudget: {
      type: String,
      enum: ['budget', 'moderate', 'luxury'],
      default: 'moderate'
    },
    interests: [String],
    favoriteDestinations: [String]
  },
  stats: {
    totalTrips: {
      type: Number,
      default: 0
    },
    totalDistance: {
      type: Number,
      default: 0
    },
    countriesVisited: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Indexes for performance
userSchema.index({ email: 1 });

// Virtual for trips
userSchema.virtual('trips', {
  ref: 'Trip',
  localField: '_id',
  foreignField: 'userId'
});

// Methods
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;