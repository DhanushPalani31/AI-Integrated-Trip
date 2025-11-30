import { useState } from 'react';
import DestinationInput from './DestinationInput';
import PreferencesSelector from './PreferencesSelector';
import { Calendar, Users, DollarSign, Loader2 } from 'lucide-react';

const TripForm = ({ onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    travelers: 2,
    budget: 'moderate',
    interests: []
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.destination || formData.destination.trim().length < 2) {
      newErrors.destination = 'Please enter a valid destination';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (start < today) {
        newErrors.startDate = 'Start date cannot be in the past';
      }

      if (end < start) {
        newErrors.endDate = 'End date must be after start date';
      }

      const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      if (daysDiff > 30) {
        newErrors.endDate = 'Trip cannot be longer than 30 days';
      }
    }

    if (formData.travelers < 1 || formData.travelers > 20) {
      newErrors.travelers = 'Number of travelers must be between 1 and 20';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Destination Input */}
      <DestinationInput
        value={formData.destination}
        onChange={(value) => handleChange('destination', value)}
        error={errors.destination}
        disabled={loading}
      />

      {/* Date Range */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Start Date *
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
              errors.startDate 
                ? 'border-red-500 focus:border-red-600' 
                : 'border-gray-200 focus:border-blue-500'
            }`}
            disabled={loading}
            required
          />
          {errors.startDate && (
            <p className="text-red-600 text-sm mt-1">{errors.startDate}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            End Date *
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => handleChange('endDate', e.target.value)}
            min={formData.startDate || new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
              errors.endDate 
                ? 'border-red-500 focus:border-red-600' 
                : 'border-gray-200 focus:border-blue-500'
            }`}
            disabled={loading}
            required
          />
          {errors.endDate && (
            <p className="text-red-600 text-sm mt-1">{errors.endDate}</p>
          )}
        </div>
      </div>

      {/* Travelers and Budget */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            Number of Travelers
          </label>
          <input
            type="number"
            value={formData.travelers}
            onChange={(e) => handleChange('travelers', parseInt(e.target.value))}
            min="1"
            max="20"
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
              errors.travelers 
                ? 'border-red-500 focus:border-red-600' 
                : 'border-gray-200 focus:border-blue-500'
            }`}
            disabled={loading}
          />
          {errors.travelers && (
            <p className="text-red-600 text-sm mt-1">{errors.travelers}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            Budget Level
          </label>
          <select
            value={formData.budget}
            onChange={(e) => handleChange('budget', e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
            disabled={loading}
          >
            <option value="budget">Budget ($)</option>
            <option value="moderate">Moderate ($$)</option>
            <option value="luxury">Luxury ($$$)</option>
          </select>
        </div>
      </div>

      {/* Preferences/Interests */}
      <PreferencesSelector
        selected={formData.interests}
        onChange={(interests) => handleChange('interests', interests)}
        disabled={loading}
      />

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
          loading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            Creating Your Trip...
          </span>
        ) : (
          'Create Trip Plan'
        )}
      </button>
    </form>
  );
};

export default TripForm;