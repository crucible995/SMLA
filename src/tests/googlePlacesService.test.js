/**
 * Test script for Google Places Service
 * 
 * This file tests the Google Places API integration to ensure thumbnails can be properly
 * fetched for city/country combinations.
 */

import { testGooglePlacesApi, getCityThumbnail, batchFetchCityThumbnails } from '../services/googlePlacesService';

// Sample cities for testing
const testCities = [
  { name: 'Berlin', country: 'Germany' },
  { name: 'Paris', country: 'France' },
  { name: 'Tokyo', country: 'Japan' }
];

/**
 * Run all tests
 */
const runTests = async () => {
  console.log('========================================');
  console.log('Google Places API Integration Test');
  console.log('========================================');
  
  // Test 1: API Connectivity Test
  console.log('\n1. Testing API connectivity...');
  const isApiWorking = await testGooglePlacesApi();
  console.log(`API connectivity test ${isApiWorking ? 'PASSED ✅' : 'FAILED ❌'}`);
  
  if (!isApiWorking) {
    console.error('Cannot proceed with further tests due to API connectivity failure.');
    console.error('Please check your REACT_APP_GOOGLE_PLACES_TOKEN environment variable.');
    return;
  }
  
  // Test 2: Single city thumbnail test
  console.log('\n2. Testing single city thumbnail fetch...');
  const berlinThumbnail = await getCityThumbnail('Berlin', 'Germany');
  console.log(`Berlin thumbnail URL: ${berlinThumbnail ? berlinThumbnail.substring(0, 100) + '...' : 'NULL'}`);
  console.log(`Single thumbnail test ${berlinThumbnail ? 'PASSED ✅' : 'FAILED ❌'}`);
  
  // Test 3: Batch fetch test
  console.log('\n3. Testing batch fetch of multiple cities...');
  const thumbnails = await batchFetchCityThumbnails(testCities);
  console.log('Thumbnails fetched:', Object.keys(thumbnails).length);
  
  Object.entries(thumbnails).forEach(([index, url]) => {
    const city = testCities[index];
    console.log(`  - ${city.name}, ${city.country}: ${url ? 'Thumbnail found ✅' : 'No thumbnail ❌'}`);
  });
  
  console.log(`Batch fetch test ${Object.keys(thumbnails).length > 0 ? 'PASSED ✅' : 'FAILED ❌'}`);

  // Summary
  console.log('\n========================================');
  console.log('Test Summary');
  console.log('========================================');
  console.log(`API Connectivity: ${isApiWorking ? 'PASSED ✅' : 'FAILED ❌'}`);
  console.log(`Single Thumbnail: ${berlinThumbnail ? 'PASSED ✅' : 'FAILED ❌'}`);
  console.log(`Batch Fetch: ${Object.keys(thumbnails).length > 0 ? 'PASSED ✅' : 'FAILED ❌'}`);
};

// Run tests
runTests().catch(error => {
  console.error('Test execution failed with error:', error);
});
