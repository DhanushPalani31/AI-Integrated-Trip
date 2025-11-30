import axios from 'axios';

/**
 * AI Service using Hugging Face Inference API (FREE tier)
 * Get free API key at: https://huggingface.co/settings/tokens
 */

class AIService {
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.baseURL = 'https://api-inference.huggingface.co/models';
    // Using a free text generation model
    this.model = 'google/flan-t5-base';
  }

  /**
   * Generate trip suggestions using AI
   */
  async generateTripSuggestions(destination, days, interests = []) {
    if (!this.apiKey) {
      console.log('⚠️ Hugging Face API key not set, using fallback suggestions');
      return this.getFallbackSuggestions(destination, days);
    }

    try {
      const prompt = `Generate 5 travel tips for a ${days}-day trip to ${destination}. Interests: ${interests.join(', ')}. Keep it concise.`;

      const response = await axios.post(
        `${this.baseURL}/${this.model}`,
        { inputs: prompt },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data && response.data[0]?.generated_text) {
        const text = response.data[0].generated_text;
        const tips = this.parseTips(text);

        return {
          tips,
          warnings: this.generateWarnings(destination),
          bestTimeToVisit: this.getBestTimeToVisit(destination)
        };
      }

      return this.getFallbackSuggestions(destination, days);
    } catch (error) {
      console.error('AI Service Error:', error.message);
      return this.getFallbackSuggestions(destination, days);
    }
  }

  /**
   * Parse AI generated text into tips array
   */
  parseTips(text) {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.slice(0, 5).map(line => line.replace(/^\d+\.\s*/, '').trim());
  }

  /**
   * Fallback suggestions when AI is unavailable
   */
  getFallbackSuggestions(destination, days) {
    return {
      tips: [
        `Explore the best-rated attractions in ${destination} first`,
        `Book hotels near main attractions to save travel time`,
        `Try local restaurants with highest ratings`,
        `Use the optimized route to minimize travel distance`,
        days > 3 
          ? 'Consider renting a car for flexibility' 
          : 'Most places are walkable or reachable by public transport'
      ],
      warnings: this.generateWarnings(destination),
      bestTimeToVisit: 'Spring or Fall for pleasant weather'
    };
  }

  /**
   * Generate location-specific warnings
   */
  generateWarnings(destination) {
    const warnings = [];
    const lowerDest = destination.toLowerCase();

    if (lowerDest.includes('mountain') || lowerDest.includes('hill')) {
      warnings.push('Weather can change quickly in mountainous areas');
    }
    if (lowerDest.includes('beach') || lowerDest.includes('coast')) {
      warnings.push('Check tide times and swimming conditions');
    }
    
    warnings.push('Always keep valuables secure');
    warnings.push('Stay hydrated and carry water');

    return warnings;
  }

  /**
   * Get best time to visit (basic logic)
   */
  getBestTimeToVisit(destination) {
    const lowerDest = destination.toLowerCase();

    if (lowerDest.includes('india') || lowerDest.includes('asia')) {
      return 'October to March (avoid monsoon season)';
    }
    if (lowerDest.includes('europe')) {
      return 'May to September (summer months)';
    }
    if (lowerDest.includes('ski') || lowerDest.includes('snow')) {
      return 'December to February (winter season)';
    }
    if (lowerDest.includes('beach') || lowerDest.includes('tropical')) {
      return 'November to April (dry season)';
    }

    return 'Spring (March-May) or Fall (September-November)';
  }

  /**
   * Generate itinerary description using AI (optional feature)
   */
  async generateItineraryDescription(places) {
    if (!this.apiKey || !places || places.length === 0) {
      return 'Visit these amazing places in an optimized order to save time!';
    }

    try {
      const placeNames = places.slice(0, 5).map(p => p.name).join(', ');
      const prompt = `Write a brief exciting description for visiting: ${placeNames}`;

      const response = await axios.post(
        `${this.baseURL}/${this.model}`,
        { inputs: prompt },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );

      if (response.data && response.data[0]?.generated_text) {
        return response.data[0].generated_text;
      }

      return 'Explore these wonderful destinations!';
    } catch (error) {
      return 'An exciting journey through these locations awaits!';
    }
  }
}

export default new AIService();