import { useContext } from 'react';
import TripContext from '../context/TripContext';

/**
 * Custom hook to access trip context
 * Usage: const { currentTrip, setCurrentTrip, loading } = useTrip();
 */
export const useTrip = () => {
  const context = useContext(TripContext);
  
  if (!context) {
    throw new Error('useTrip must be used within TripProvider');
  }
  
  return context;
};

export default useTrip;