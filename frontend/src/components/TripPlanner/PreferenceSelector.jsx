import { Heart } from 'lucide-react';

const PreferencesSelector = ({ selected = [], onChange, disabled = false }) => {
  const interests = [
    { id: 'food', label: 'Food & Dining', icon: '🍽️' },
    { id: 'culture', label: 'Culture & History', icon: '🏛️' },
    { id: 'nature', label: 'Nature & Parks', icon: '🌳' },
    { id: 'adventure', label: 'Adventure', icon: '🎿' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️' },
    { id: 'nightlife', label: 'Nightlife', icon: '🌃' },
    { id: 'museums', label: 'Museums', icon: '🖼️' },
    { id: 'architecture', label: 'Architecture', icon: '🏗️' },
    { id: 'beach', label: 'Beach & Water', icon: '🏖️' },
    { id: 'sports', label: 'Sports', icon: '⚽' },
    { id: 'wellness', label: 'Wellness & Spa', icon: '💆' },
    { id: 'photography', label: 'Photography', icon: '📸' }
  ];

  const toggleInterest = (interestLabel) => {
    if (disabled) return;

    const newSelected = selected.includes(interestLabel)
      ? selected.filter(i => i !== interestLabel)
      : [...selected, interestLabel];
    
    onChange(newSelected);
  };

  return (
    <div>
      <label className="flex items-center gap-2 text-gray-700 font-medium mb-3">
        <Heart className="w-5 h-5 text-blue-600" />
        Interests & Preferences (Optional)
      </label>
      
      <p className="text-sm text-gray-600 mb-3">
        Select your interests to get personalized recommendations
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {interests.map((interest) => {
          const isSelected = selected.includes(interest.label);
          
          return (
            <button
              key={interest.id}
              type="button"
              onClick={() => toggleInterest(interest.label)}
              disabled={disabled}
              className={`
                flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all
                ${isSelected 
                  ? 'border-blue-600 bg-blue-50 text-blue-700' 
                  : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <span className="text-2xl mb-2">{interest.icon}</span>
              <span className="text-sm font-medium text-center">{interest.label}</span>
            </button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <span className="font-semibold">{selected.length}</span> interest{selected.length !== 1 ? 's' : ''} selected: {selected.join(', ')}
          </p>
        </div>
      )}
    </div>
  );
};

export default PreferencesSelector;