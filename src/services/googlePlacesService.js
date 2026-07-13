/**
 * Google Places API Service
 * 
 * Provides utilities for fetching city thumbnails using the Google Places API
 */

// Get token from environment variable
const GOOGLE_PLACES_TOKEN = process.env.REACT_APP_GOOGLE_PLACES_TOKEN || '';

// Log token status for debugging (similar to how it's done in GlobeMap.jsx)
console.log('Google Places token loaded:', process.env.REACT_APP_GOOGLE_PLACES_TOKEN ? 'Successfully' : 'Failed');

// Constants
const THUMBNAIL_MAX_WIDTH = 400; // Max width for thumbnails
const REQUEST_TIMEOUT = 15000; // 15 seconds timeout
const PHOTO_BASE_URL = 'https://maps.googleapis.com/maps/api/place/photo';

/**
 * Get a thumbnail image for a city/country
 * 
 * @param {string} cityName - Name of the city
 * @param {string} countryName - Name of the country
 * @returns {Promise<string|null>} - URL of the thumbnail or null if not found
 */
export const getCityThumbnail = async (cityName, countryName) => {
  console.log(`[GooglePlacesService] Fetching thumbnail for ${cityName}, ${countryName}`);
  
  if (!GOOGLE_PLACES_TOKEN) {
    console.error('[GooglePlacesService] No Google Places API token found in environment variables');
    return null;
  }

  try {
    // First, search for places related to the city
    const photoReference = await findPhotoReference(cityName, countryName);
    
    if (!photoReference) {
      console.warn(`[GooglePlacesService] No photo reference found for ${cityName}, ${countryName}`);
      return null;
    }

    // Construct the photo URL using the reference
    const photoUrl = `${PHOTO_BASE_URL}?maxwidth=${THUMBNAIL_MAX_WIDTH}&photoreference=${photoReference}&key=${GOOGLE_PLACES_TOKEN}`;
    console.log(`[GooglePlacesService] Photo URL generated for ${cityName} (truncated): ${photoUrl.substring(0, 100)}...`);
    
    return photoUrl;
  } catch (error) {
    console.error(`[GooglePlacesService] Error fetching thumbnail for ${cityName}, ${countryName}:`, error);
    return null;
  }
};

/**
 * Find a photo reference for a place using the Google Places API Text Search
 * 
 * @param {string} cityName - Name of the city
 * @param {string} countryName - Name of the country
 * @returns {Promise<string|null>} - Photo reference or null if not found
 */
const findPhotoReference = async (cityName, countryName) => {
  // Generate search queries in order of priority
  const searchQueries = [
    `city center ${cityName} ${countryName}`,
    `main square ${cityName} ${countryName}`,
    `tourist attractions in ${cityName} ${countryName}`,
    `landmark ${cityName} ${countryName}`,
    `${cityName} ${countryName}` // General fallback
  ];
  
  // Try each query until we find a photo reference
  for (const query of searchQueries) {
    console.log(`[GooglePlacesService] Trying search query: '${query}'`);
    
    try {
      // Construct Text Search request URL
      const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${GOOGLE_PLACES_TOKEN}`;
      
      // Use fetch API to make the request
      const response = await fetch(textSearchUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Check if we have results
      if (data.status === 'OK' && data.results && data.results.length > 0) {
        console.log(`[GooglePlacesService] Query '${query}' returned ${data.results.length} results.`);
        
        // Find the first result with a photo
        for (let i = 0; i < data.results.length; i++) {
          const place = data.results[i];
          if (place.photos && place.photos.length > 0) {
            const photoRef = place.photos[0].photo_reference;
            const placeName = place.name || 'Unknown Place';
            const placeTypes = place.types || [];
            
            console.log(`[GooglePlacesService] Found photo reference from place (result #${i+1}): '${placeName}' (Types: ${placeTypes.join(', ')}) using query '${query}'.`);
            return photoRef;
          }
        }
      } else {
        console.log(`[GooglePlacesService] No results found for query '${query}'. Status: ${data.status}`);
      }
    } catch (error) {
      console.error(`[GooglePlacesService] Error searching for '${query}':`, error);
      // Continue to next query despite error
    }
  }
  
  // No photo reference found after trying all queries
  return null;
};

/**
 * Batch fetch thumbnails for multiple cities
 * 
 * @param {Array} cities - Array of city objects with name and country properties
 * @returns {Promise<Object>} - Object mapping city indices to thumbnail URLs
 */
export const batchFetchCityThumbnails = async (cities) => {
  console.log(`[GooglePlacesService] Batch fetching thumbnails for ${cities.length} cities`);
  
  const thumbnails = {};
  
  // Using Promise.all to fetch all thumbnails in parallel
  const promises = cities.map(async (city, index) => {
    const countryName = city.country || '';
    const cityName = city.name || '';
    
    // Skip if missing data
    if (!cityName || !countryName) {
      console.warn(`[GooglePlacesService] Missing city or country name for index ${index}`);
      return;
    }
    
    try {
      const thumbnailUrl = await getCityThumbnail(cityName, countryName);
      if (thumbnailUrl) {
        thumbnails[index] = thumbnailUrl;
        console.log(`[GooglePlacesService] Successfully fetched thumbnail for ${cityName}, ${countryName}`);
      }
    } catch (error) {
      console.error(`[GooglePlacesService] Error fetching thumbnail for ${cityName}, ${countryName}:`, error);
    }
  });
  
  // Wait for all thumbnail fetch operations to complete
  await Promise.all(promises);
  
  return thumbnails;
};

/**
 * Tests the Google Places API connectivity
 * @returns {Promise<boolean>} - Whether the API is accessible
 */
export const testGooglePlacesApi = async () => {
  if (!GOOGLE_PLACES_TOKEN) {
    console.error('[GooglePlacesService] No Google Places API token found in environment variables');
    return false;
  }
  
  try {
    // Make a simple test query
    const testUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=Google&key=${GOOGLE_PLACES_TOKEN}`;
    const response = await fetch(testUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('[GooglePlacesService] API test successful. Status:', data.status);
    
    return data.status === 'OK';
  } catch (error) {
    console.error('[GooglePlacesService] API test failed:', error);
    return false;
  }
};
