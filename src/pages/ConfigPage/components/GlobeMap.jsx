import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import DeploymentLocationPopup from './DeploymentLocationPopup';
import MapInstructions from './MapInstructions';
import CitySelectionPanel from './CitySelectionPanel';
import AgentInfoPanel from './AgentInfoPanel';
import LoadingTriangle from '../../SimulationExperience/components/LoadingTriangle';
// Import the city data
import citiesData from '../../../data/filtered_cities_over_50k_array.json';
// Import the country name mapping
import countryNameMapping from '../../../data/countryNameMapping.json';

// Mapbox access token from environment variable
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || '';

// Log token status for debugging
console.log('Mapbox token loaded:', process.env.REACT_APP_MAPBOX_TOKEN ? 'Successfully' : 'Failed');

// Check if WebGL is supported
const isWebGLSupported = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && 
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch (e) {
    console.error('WebGL support check error:', e);
    return false;
  }
};

const GlobeMap = ({ onCitiesDisplayed, onCitySelected }) => {
  // Agent info data - passed from parent or defined here
  const agentInfo = {
    "Body": "Human Replica",
    "ID": "Luma",
    "Mechanical Aptitude": "Proficient"
  };
  
  // Agent system information data
  const agentSystemInfo = {
    "Deepseek": "Orchestrator: Deepseek R1\nOperator: Deepseek V3",
    "Meta": "Orchestrator: Llama 3.3 405b\nOperator: Llama 3.3 70b",
    "Google": "Orchestrator: Gemma 3 27b\nOperator: Gemma 2 9b",
    "Cohere": "Orchestrator: Command A\nOperator: TBD"
  };
  
  const selectedAgentSystem = "Deepseek"; // This could be passed as a prop later
  
  // Agent info tooltip state
  const [agentTooltip, setAgentTooltip] = useState({ 
    show: false, 
    text: '',
    position: { x: 0, y: 0 } 
  });
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [lng, setLng] = useState(-70.9);
  const [lat, setLat] = useState(42.35);
  const [zoom, setZoom] = useState(2.85);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(null);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [showLocationPopup, setShowLocationPopup] = useState(true); // Show popup by default for new users
  const [showMapInstructions, setShowMapInstructions] = useState(false); // Controls visibility of map instructions
  const [showBlurOverlay, setShowBlurOverlay] = useState(true); // Control blur overlay visibility
  const [blurOpacity, setBlurOpacity] = useState(1); // Control blur overlay opacity for fade effect
  const [isDragging, setIsDragging] = useState(false); // Track if map is being dragged
  // New state for city selection
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCities, setSelectedCities] = useState([]);
  const [showCitySelection, setShowCitySelection] = useState(false);
  // Map brightness control
  const [mapBrightness, setMapBrightness] = useState(0.965); // 0.965 = 3.5% darker than normal
  // Loading animation state
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(true);
  const [loadingOverlayOpacity, setLoadingOverlayOpacity] = useState(1);
  
  /**
   * Selects a random city from citiesData and returns its coordinates
   * @param {boolean} animate - Whether to animate the map to fly to the location (requires map.current to be initialized)
   * @returns {Object|null} - The selected city or null if no valid city was found
   */
  const selectRandomCity = (animate = false) => {
    if (!citiesData || citiesData.length === 0) {
      console.warn('GlobeMap: Cannot select random city - city data not available.');
      return null;
    }

    const randomIndex = Math.floor(Math.random() * citiesData.length);
    const randomCity = citiesData[randomIndex];
    
    if (!randomCity || !randomCity.coordinates || 
        typeof randomCity.coordinates.lon !== 'number' || 
        typeof randomCity.coordinates.lat !== 'number') {
      console.warn('GlobeMap: Selected random city is invalid or missing coordinates.');
      return null;
    }
    
    const coords = {
      lng: randomCity.coordinates.lon,
      lat: randomCity.coordinates.lat
    };
    
    console.log(`GlobeMap: Selected random city: ${randomCity.name}, ${randomCity.country} (Lng: ${coords.lng}, Lat: ${coords.lat})`);
    
    if (animate && map.current) {
      console.log(`GlobeMap: Flying to selected random city`);
      map.current.flyTo({
        center: [coords.lng, coords.lat],
        essential: true,
        duration: 1500
      });
    }
    
    return {
      city: randomCity,
      coordinates: coords
    };
  };

  useEffect(() => {
    console.log('GlobeMap component mounted');
    console.log('Map container ref:', mapContainer.current);
    
    // Start the loading overlay timer
    const loadingTimer = setTimeout(() => {
      console.log('[GlobeMap] Starting loading overlay fade-out');
      setLoadingOverlayOpacity(0);
      
      // Remove overlay after fade completes
      setTimeout(() => {
        console.log('[GlobeMap] Removing loading overlay');
        setShowLoadingOverlay(false);
      }, 500);
    }, 2900);
    
    // Check WebGL support
    const webGLSupport = isWebGLSupported();
    console.log('WebGL supported:', webGLSupport);
    setWebGLSupported(webGLSupport);
    
    if (!webGLSupport) {
      setMapError('WebGL is not supported in your browser. The map cannot be displayed.');
      return;
    }
    
    // Check if map is already initialized
    if (map.current) {
      console.log('Map already initialized, skipping initialization');
      return;
    }
    
    // Check if map container exists
    if (!mapContainer.current) {
      const error = 'Map container ref is null, cannot initialize map';
      console.error(error);
      setMapError(error);
      return;
    }
    
    // Small timeout to ensure the DOM is fully rendered
    const initTimeout = setTimeout(() => {
      console.log('Initializing Mapbox map...');
      console.log('Mapbox GL JS version:', mapboxgl.version);
      console.log('Container dimensions:', {
        width: mapContainer.current.clientWidth,
        height: mapContainer.current.clientHeight,
        offsetWidth: mapContainer.current.offsetWidth,
        offsetHeight: mapContainer.current.offsetHeight
      });
      
      // Determine initial center coordinates
      let initialLng = lng; // Default from state (e.g., -70.9)
      let initialLat = lat; // Default from state (e.g., 42.35)

      // Try to select a random city for the initial position
      const initialRandomCity = selectRandomCity(false);
      if (initialRandomCity) {
        initialLng = initialRandomCity.coordinates.lng;
        initialLat = initialRandomCity.coordinates.lat;
        console.log(`GlobeMap: Initializing map at random city: ${initialRandomCity.city.name}, ${initialRandomCity.city.country}`);
      } else {
        console.warn('GlobeMap: Using default initial coordinates.');
      }
      
      try {
        // Create the map instance
        console.log('Setting up map with streets-v12 style');
        map.current = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/streets-v12', // Back to streets style
          center: [initialLng, initialLat],
          zoom: zoom,
          minZoom: 2, // Prevent zooming out beyond initial level
          maxZoom: 4.25, // Prevent zooming in beyond this level
          projection: 'mercator', // Set the map projection to mercator
          // antialias: true, // Disabled for performance testing
          // preserveDrawingBuffer: true, // Disabled for performance testing
          attributionControl: false // We'll add this manually to have more control
        });
        
        console.log('Map instance created successfully with streets-v12 style:', map.current);

        // Log coordinates when map is clicked
        map.current.on('click', (e) => {
          const clickedLng = e.lngLat.lng.toFixed(4);
          const clickedLat = e.lngLat.lat.toFixed(4);
          console.log(`Map clicked at: Longitude: ${clickedLng}, Latitude: ${clickedLat}`);
          
          // Perform reverse geocoding to get the country name
          getCountryFromCoordinates(e.lngLat.lng, e.lngLat.lat);
        });

        /**
         * Performs reverse geocoding to get the country name from coordinates
         * @param {number} lng - Longitude
         * @param {number} lat - Latitude
         */
        const getCountryFromCoordinates = async (lng, lat) => {
          try {
            console.log(`Performing reverse geocoding for: ${lng}, ${lat}`);
            
            // Create the reverse geocoding URL with the Mapbox API
            // Requesting only country type to optimize the response
            const geocodingUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}&types=country&limit=1`;
            
            console.log('Fetching country data...');
            const response = await fetch(geocodingUrl);
            
            if (!response.ok) {
              throw new Error(`Geocoding API error: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('Geocoding API response:', data);
            
            if (data.features && data.features.length > 0) {
              const country = data.features[0].place_name;
              const countryCode = data.features[0].properties.short_code;
              console.log(`Clicked on country: ${country} (${countryCode})`);
              
              // Extract the country name - sometimes place_name includes extra info
              const countryName = data.features[0].text;
              console.log(`Country name: ${countryName}`);
              
              // Set the selected country
              setSelectedCountry(countryName);
              
              // Find and log top cities for this country
              findAndLogTopCities(countryName);
            } else {
              console.log('No country found at these coordinates (might be over water or unclaimed territory)');
              // Clear any previous city selection
              setSelectedCities([]);
              setShowCitySelection(false);
            }
          } catch (error) {
            console.error('Error getting country from coordinates:', error);
            // Clear any previous city selection on error
            setSelectedCities([]);
            setShowCitySelection(false);
          }
        };
        
        /**
         * Filters cities by country, sorts by population, and selects one city from each
         * population tier (top, middle, bottom) to display in the UI.
         * @param {string} countryName - The name of the country to filter by.
         */
        const findAndLogTopCities = (countryName) => {
          console.log(`Searching for tiered cities in Mapbox country: ${countryName}`);

          // Use the mapping to find the corresponding country name in our dataset
          const searchCountryName = countryNameMapping[countryName] || countryName;
          console.log(`Using search name for dataset: ${searchCountryName}`);

          // Filter cities belonging to the search country name
          let countryCities = citiesData.filter(city => city.country === searchCountryName);

          if (countryCities.length === 0) {
            console.log(`No cities found in the dataset for ${searchCountryName}. Checking original Mapbox name: ${countryName}`);
            // Fallback: try searching with the original Mapbox name if the mapped name yielded no results
            const fallbackCities = citiesData.filter(city => city.country === countryName);
            if (fallbackCities.length === 0) {
                console.log(`Still no cities found using original Mapbox name: ${countryName}. Dataset might lack data or use a different name format.`);
                setSelectedCities([]);
                setShowCitySelection(false);
                return;
            } else {
                console.log(`Found cities using original Mapbox name: ${countryName}`);
                countryCities = fallbackCities; // Use the fallback results
            }
          }

          // Sort cities by population in descending order (highest population first)
          const sortedCities = countryCities.sort((a, b) => b.population - a.population);
          console.log(`Found ${sortedCities.length} cities for ${searchCountryName}.`);

          let citiesForSelection = [];

          // Handle cases based on the number of cities found
          if (sortedCities.length < 3) {
            // If fewer than 3 cities, select all of them
            console.log(`Fewer than 3 cities found (${sortedCities.length}). Selecting all available cities.`);
            citiesForSelection = [...sortedCities]; // Use a copy
          } else {
            // If 3 or more cities, select one from each population tier
            console.log('Selecting one city from each population tier (Top, Middle, Bottom).');
            const n = sortedCities.length;

            // --- Tier Calculation (45% Top, 35% Middle, 20% Bottom) --- 
            // Divide the sorted list into three tiers based on the specified percentages.
            // Using Math.ceil to avoid index issues with small numbers and ensure full coverage.
            const topTierEndIndex = Math.ceil(n * 0.45); // End index for the top 45%
            const middleTierEndIndex = Math.ceil(n * (0.45 + 0.35)); // End index for the top 80% (45% + 35%)

            // Define the tiers based on sorted indices
            const topTier = sortedCities.slice(0, topTierEndIndex);
            const middleTier = sortedCities.slice(topTierEndIndex, middleTierEndIndex);
            const bottomTier = sortedCities.slice(middleTierEndIndex);

            console.log(`Tier sizes: Top=${topTier.length}, Middle=${middleTier.length}, Bottom=${bottomTier.length}`);

            // --- Random Selection from Tiers --- 
            // Select one random city from each tier.
            const topCity = topTier[Math.floor(Math.random() * topTier.length)];
            const middleCity = middleTier[Math.floor(Math.random() * middleTier.length)];
            const bottomCity = bottomTier[Math.floor(Math.random() * bottomTier.length)];

            citiesForSelection = [topCity, middleCity, bottomCity];
            
            console.log('[GlobeMap] Tiered selected cities:', citiesForSelection.map(city => `${city.name} (Pop: ${city.population.toLocaleString()})`));

            // --- Optional: Log Top 10 for reference (can be kept or removed) ---
            const top10Cities = sortedCities.slice(0, 10);
            console.log(`%cReference: Top ${top10Cities.length} most populated cities for ${countryName} (using search term: ${searchCountryName}):`, 'color: #9ca3af; font-weight: normal; font-size: 12px;');
            top10Cities.forEach((city, index) => {
                console.log(
                    `%c${index + 1}. ${city.name}%c - Population: ${city.population.toLocaleString()}`, 
                    'color: #a1a1aa;', 
                    'color: #a1a1aa;'
                );
            });
          }

          // Update state with the selected cities (either tiered or all if < 3)
          setSelectedCities(citiesForSelection);
          setShowCitySelection(true); // Show the panel with the selected cities
          
          // We'll notify the parent that cities are loaded only after the loading animation completes
          // This is now handled via the CitySelectionPanel's onLoadingChange callback
        };

        // Add attribution control
        map.current.addControl(new mapboxgl.AttributionControl({
          compact: true
        }));

        // Apply custom CSS for glassy navigation controls
        const customControlsStyle = document.createElement('style');
        customControlsStyle.setAttribute('data-mapbox-controls', 'true');
        customControlsStyle.textContent = `
          /* Make the navigation controls glassy */
          .mapboxgl-ctrl-group {
            background: rgba(30, 41, 59, 0.28) !important;
            backdrop-filter: blur(4px) !important;
            -webkit-backdrop-filter: blur(4px) !important;
            border: 1px solid rgba(59, 130, 246, 0.45) !important;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 0 10px rgba(120, 180, 255, 0.2) !important;
            border-radius: 4px !important;
            overflow: hidden !important;
          }
          
          /* Style the buttons inside the control group */
          .mapboxgl-ctrl-group button {
            background-color: transparent !important;
            border: none !important;
            color: rgba(219, 234, 254, 0.65) !important;
          }
          
          /* Change the color of the control icons to pale blue-white */
          .mapboxgl-ctrl-group button span {
            filter: brightness(0) saturate(100%) invert(95%) sepia(14%) saturate(419%) hue-rotate(177deg) brightness(91%) contrast(97%) !important;
          }
          
          /* Add glow to the icons */
          .mapboxgl-ctrl-group button span.mapboxgl-ctrl-icon {
            filter: brightness(0) saturate(100%) invert(95%) sepia(14%) saturate(419%) hue-rotate(177deg) brightness(91%) contrast(97%) 
                    drop-shadow(0 0 4px rgba(219, 234, 254, 0.8)) 
                    drop-shadow(0 0 8px rgba(173, 206, 243, 0.6)) !important;
          }
          
          /* Style the button hover state */
          .mapboxgl-ctrl-group button:hover {
            background-color: rgba(59, 130, 246, 0.3) !important;
          }
          
          /* Ensure the compass is visible */
          .mapboxgl-ctrl-compass {
            display: block;
            opacity: 1;
          }
          
          /* Make the compass arrow pale blue-white with glow */
          .mapboxgl-ctrl-compass .mapboxgl-ctrl-icon {
            opacity: 0.85 !important;
            filter: brightness(0) saturate(100%) invert(95%) sepia(14%) saturate(419%) hue-rotate(177deg) brightness(103%) contrast(97%) 
                    drop-shadow(0 0 3px rgba(219, 234, 254, 0.7)) 
                    drop-shadow(0 0 6px rgba(173, 206, 243, 0.5)) !important;
          }
          
          /* Keep the zoom buttons fully visible */
          .mapboxgl-ctrl-zoom-in,
          .mapboxgl-ctrl-zoom-out {
            opacity: 1 !important;
          }
          
          /* Set Mapbox attribution and logo to 72% opacity */
          .mapboxgl-ctrl-attrib-inner {
            opacity: 0.74 !important;
          }
          
          /* Set Mapbox logo to 72% opacity */
          .mapboxgl-ctrl-logo {
            opacity: 0.58 !important;
          }
          
          /* Make the 'i' button (attribution button) completely invisible */
          .mapboxgl-ctrl-attrib-button {
            opacity: 0 !important;
            visibility: hidden !important;
            display: none !important;
          }
        `;
        document.head.appendChild(customControlsStyle);
        console.log('Added custom glassy styles for map controls and set attribution/logo opacity to 55%, i-button to 75%');
        
        // Create a base64-encoded version of the cursor SVG (scaled down by 10%)
        const customCursorSVG = `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 512 512" width="20.8" height="20.8"><g><path d="M90.998,512c-1.934,0-3.882-0.366-5.742-1.143c-5.61-2.314-9.258-7.793-9.258-13.857V15c0-6.064,3.647-11.543,9.258-13.857c5.625-2.329,12.056-1.025,16.348,3.252l330,331c4.292,4.292,5.581,10.737,3.252,16.348c-2.314,5.61-7.793,9.258-13.857,9.258H247.209L101.604,507.606C98.733,510.477,94.895,512,90.998,512z"/></g></svg>`;
        
        // Convert the SVG to a base64 data URL
        const base64Cursor = btoa(customCursorSVG);
        
        // Add cursor style to document head
        const cursorStyle = document.createElement('style');
        cursorStyle.setAttribute('data-mapbox-cursor', 'true');
        cursorStyle.textContent = `
          /* Target the canvas element directly for better specificity */
          .mapboxgl-canvas {
            cursor: url('data:image/svg+xml;base64,${base64Cursor}'), auto !important;
          }
          
          /* When dragging, use the grabbing cursor */
          .mapboxgl-canvas.dragging,
          .map-container.dragging .mapboxgl-canvas {
            cursor: grabbing !important;
          }
        `;
        document.head.appendChild(cursorStyle);
        console.log('Added custom cursor styles for map with base64 encoding');

        // Add navigation controls (zoom in/out, rotation)
        map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
        console.log('Navigation controls added');
        
        // Ensure cursor is properly applied when map first renders
        map.current.on('idle', () => {
          const canvas = mapContainer.current?.querySelector('.mapboxgl-canvas');
          if (canvas && !showBlurOverlay && !showMapInstructions) {
            // Get the custom cursor from the style tag
            const cursorStyles = document.querySelector('style[data-mapbox-cursor="true"]');
            if (cursorStyles) {
              const cursorMatch = cursorStyles.textContent.match(/url\('data:image\/svg\+xml;base64,([^']+)'\)/);
              if (cursorMatch && cursorMatch[1]) {
                const base64Cursor = cursorMatch[1];
                // Apply the cursor directly
                canvas.style.cursor = `url('data:image/svg+xml;base64,${base64Cursor}'), auto`;
                console.log('[GlobeMap] Applied cursor on initial map idle');
              }
            }
          }
        });

        // Log when map is loaded
        map.current.on('load', () => {
          console.log('Map loaded successfully!');
          setMapLoaded(true);
          setMapError(null);
          // Apply brightness adjustment to make the map 5% darker
          console.log('Applying 5% darkness adjustment to map');
          
          // Add a semi-transparent dark layer over the map to darken it
          map.current.addLayer({
            id: 'darkness-overlay',
            type: 'background',
            paint: {
              'background-color': 'rgba(0, 0, 0, 0.05)', // 5% black overlay
              'background-opacity': 0.6
            }
          });
          
          console.log('Darkness adjustment applied');
          
          // Hide all road-related layers
          console.log('Hiding all road-related layers while keeping Streets v12 style');
          const layers = map.current.getStyle().layers;
          const roadLayerPrefixes = [
            'road-', 
            'bridge-', 
            'tunnel-',
            'street',
            'highway',
            'motorway',
            'trunk',
            'primary',
            'secondary',
            'tertiary',
            'pedestrian',
            'path',
            'track',
            'service',
            'transit'
          ];
          layers.forEach(layer => {
            const layerId = layer.id;
            const isRoadLayer = roadLayerPrefixes.some(prefix => 
              layerId.includes(prefix) || 
              (layer.type === 'line' && layer.source === 'composite' && 
               layer['source-layer'] === 'road')
            );
            if (isRoadLayer) {
              console.log(`Hiding road layer: ${layerId} (type: ${layer.type}, source-layer: ${layer['source-layer']})`);
              map.current.setLayoutProperty(layerId, 'visibility', 'none');
            }
          });
          console.log('Road layers hidden successfully');
          console.log('Map style after hiding roads:', map.current.getStyle());
        });

        // Apply brightness reduction when map style is loaded
        map.current.on('style.load', () => {
          console.log('Map style loaded, applying brightness reduction');
          
          // Method 1: Add a semi-transparent dark overlay layer
          map.current.addLayer({
            id: 'brightness-overlay',
            type: 'background',
            paint: {
              'background-color': '#000000',
              'background-opacity': 1 - mapBrightness // 0.05 for 5% darkness
            }
          }, 'country-label'); // Insert before labels to keep them readable
          
          // Method 2: Apply fog effect for additional depth and brightness control
          map.current.setFog({
            'range': [1.5, 12], // Further increased range to reduce fog effect
            'color': 'rgba(0, 0, 0, ' + (0.1 * (1 - mapBrightness)) + ')', // Further reduced fog darkness
            'horizon-blend': 0.03 // Further reduced blend for more subtle fog effect
          });
          
          // Log the brightness settings applied
          console.log('Map brightness set to:', mapBrightness, 
                      'Overlay opacity:', 1 - mapBrightness,
                      'Fog applied with color:', 'rgba(0, 0, 0, ' + (0.1 * (1 - mapBrightness)) + ')');

          // --- START: Adjust admin boundary opacity ---
          console.log('Adjusting opacity for administrative level 1 boundaries...');
          const layers = map.current.getStyle().layers;
          
          // Define the target admin level 1 layers and their default opacities in streets-v12
          const adminLevel1LayersConfig = {
            'admin-1-boundary': { defaultOpacity: 0.4 },
            'admin-1-boundary-bg': { defaultOpacity: 0.2 }
          };

          layers.forEach(layer => {
            if (adminLevel1LayersConfig.hasOwnProperty(layer.id) && layer.type === 'line') {
              // Double-check that the layer comes from the 'admin' source-layer in the 'composite' source
              if (layer.source === 'composite' && layer['source-layer'] === 'admin') {
                const config = adminLevel1LayersConfig[layer.id];
                const originalOpacity = config.defaultOpacity;
                const reducedOpacity = originalOpacity * 0.65;

                try {
                  map.current.setPaintProperty(layer.id, 'line-opacity', [
                    'case',
                    ['==', ['get', 'iso_3166_1'], 'US'], // Condition: if 'iso_3166_1' property is 'US'
                    originalOpacity,                     // Value if true: Use original opacity for US
                    reducedOpacity                       // Value if false: Use 50% reduced opacity for others
                  ]);
                  console.log(`Adjusted line-opacity for ${layer.id}: US -> ${originalOpacity}, Others -> ${reducedOpacity}`);
                } catch (error) {
                  console.error(`Failed to set paint property for ${layer.id}:`, error);
                }
              }
            }
          });
          // --- END: Adjust admin boundary opacity ---
          
          setMapLoaded(true);
        });

        // Log any errors
        map.current.on('error', (e) => {
          const errorMsg = `Mapbox error: ${e.error?.message || JSON.stringify(e)}`;
          console.error(errorMsg);
          setMapError(errorMsg);
        });

        // Add zoom change event listener to enforce zoom limits
        map.current.on('zoom', () => {
          const currentZoom = map.current.getZoom();
          
          // Enforce zoom limits
          if (currentZoom > 4.25) {
            map.current.setZoom(4.25);
          } else if (currentZoom < 2) {
            map.current.setZoom(2);
          } else {
            setZoom(currentZoom);
          }
        });
        
        // Setup cursor change events for drag interactions
        map.current.on('dragstart', () => {
          console.log('Map drag started');
          setIsDragging(true);
          
          // Get canvas element directly
          const canvas = mapContainer.current.querySelector('.mapboxgl-canvas');
          if (canvas) {
            canvas.classList.add('dragging');
            console.log('Added dragging class to canvas');
          }
          
          if (mapContainer.current) {
            mapContainer.current.classList.add('dragging');
          }
        });
        
        map.current.on('dragend', () => {
          console.log('Map drag ended');
          setIsDragging(false);
          
          // Get canvas element directly
          const canvas = mapContainer.current.querySelector('.mapboxgl-canvas');
          if (canvas) {
            canvas.classList.remove('dragging');
            console.log('Removed dragging class from canvas');
          }
          
          if (mapContainer.current) {
            mapContainer.current.classList.remove('dragging');
          }
        });
        
        // Also handle mouseup events to ensure cursor is reset in all cases
        map.current.on('mouseup', () => {
          if (isDragging) {
            console.log('Mouse up during drag');
            setIsDragging(false);
            
            // Get canvas element directly
            const canvas = mapContainer.current.querySelector('.mapboxgl-canvas');
            if (canvas) {
              canvas.classList.remove('dragging');
            }
            
            if (mapContainer.current) {
              mapContainer.current.classList.remove('dragging');
            }
          }
        });
      } catch (error) {
        const errorMsg = `Error initializing Mapbox map: ${error.message || JSON.stringify(error)}`;
        console.error(errorMsg);
        setMapError(errorMsg);
      }
    }, 100); // Small delay to ensure DOM is ready

    // Clean up on unmount
    return () => {
      console.log('Cleaning up map instance...');
      clearTimeout(initTimeout);
      clearTimeout(loadingTimer);
      if (map.current) {
        map.current.remove();
        console.log('Map instance removed');
      }
      
      // Remove custom styles
      const customStyles = document.querySelector('style[data-mapbox-controls="true"]');
      if (customStyles) {
        customStyles.remove();
        console.log('Removed custom control styles');
      }
      
      // Remove cursor styles
      const cursorStyles = document.querySelector('style[data-mapbox-cursor="true"]');
      if (cursorStyles) {
        cursorStyles.remove();
        console.log('Removed custom cursor styles');
      }
    };
  }, []); // Remove lng, lat, zoom from dependencies to prevent re-initialization

  // Function to adjust map brightness
  const adjustMapBrightness = (brightnessValue) => {
    if (!map.current || !mapLoaded) return;
    
    console.log('Adjusting map brightness to:', brightnessValue);
    setMapBrightness(brightnessValue);
    
    // Update overlay opacity
    map.current.setPaintProperty(
      'brightness-overlay',
      'background-opacity',
      1 - brightnessValue
    );
    
    // Update fog color
    map.current.setFog({
      'range': [1.5, 12], // Further increased range to reduce fog effect
      'color': 'rgba(0, 0, 0, ' + (0.1 * (1 - brightnessValue)) + ')', // Further reduced fog darkness
      'horizon-blend': 0.03 // Further reduced blend for more subtle fog effect
    });
    
    console.log('Map brightness adjusted, new overlay opacity:', 1 - brightnessValue);
  };

  // Force resize the map when the container size changes
  useEffect(() => {
    const handleResize = () => {
      console.log('Window resized, resizing map...');
      if (map.current) {
        map.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);
    
    // Also trigger resize after a short delay to ensure proper rendering
    const resizeTimeout = setTimeout(() => {
      handleResize();
    }, 500);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [mapLoaded]);

  // Function to handle closing the popup
  const handleCloseLocationPopup = () => {
    console.log('[GlobeMap] Closing deployment location popup');
    setShowLocationPopup(false);
    
    // Keep blur overlay active and show map instructions immediately
    console.log('[GlobeMap] Keeping blur overlay and showing map instructions');
    // Use a minimal delay to ensure the popup closing animation has started
    setTimeout(() => {
      setShowMapInstructions(true);
      console.log('[GlobeMap] Map instructions visible');
    }, 200);
  };
  
  // Function to handle closing the city selection panel
  const handleCloseCitySelection = () => {
    console.log('[GlobeMap] Closing city selection panel');
    setShowCitySelection(false);
    setSelectedCities([]);
    
    // Notify parent component that cities are no longer being displayed
    if (onCitiesDisplayed && typeof onCitiesDisplayed === 'function') {
      console.log('[GlobeMap] Notifying parent that cities are no longer displayed');
      onCitiesDisplayed(false, '');
    }
  };
  
  // Listen for map instructions visibility changes
  useEffect(() => {
    if (!showMapInstructions) return;
    
    console.log('[GlobeMap] Map instructions shown, scheduling blur fade-out');
    
    // Based on MapInstructions.jsx timing: 100ms initial delay + 750ms before second line + 1800ms display time
    const instructionsShowTime = 100 + 750 + 1900; // Total time before instructions start to fade
    const fadeOutDuration = 1650; // Duration of the fade-out animation (matches MapInstructions fade-out)
    
    // Set a timer to start fading out the blur when instructions start to fade
    const startFadeTimer = setTimeout(() => {
      console.log('[GlobeMap] Starting blur overlay fade-out');
      // Start the opacity transition
      setBlurOpacity(0);
      
      // Set a timer to completely remove the blur overlay after fade completes
      setTimeout(() => {
        console.log('[GlobeMap] Removing blur overlay after fade completed');
        setShowBlurOverlay(false);
        
        // Force cursor update - trigger a small mouse event to refresh the cursor
        setTimeout(() => {
          console.log('[GlobeMap] Forcing cursor style update');
          // Get the canvas element
          const canvas = mapContainer.current?.querySelector('.mapboxgl-canvas');
          if (canvas) {
            // Method 1: Create and dispatch a synthetic mousemove event to refresh the cursor
            const event = new MouseEvent('mousemove', {
              view: window,
              bubbles: true,
              cancelable: true
            });
            canvas.dispatchEvent(event);
            
            // Method 2: Fallback - explicitly set the cursor style in case the event doesn't work
            // Get the custom cursor from any existing style tag
            const cursorStyles = document.querySelector('style[data-mapbox-cursor="true"]');
            if (cursorStyles) {
              // Extract the base64 cursor value using a regex
              const cursorMatch = cursorStyles.textContent.match(/url\('data:image\/svg\+xml;base64,([^']+)'\)/);
              if (cursorMatch && cursorMatch[1]) {
                const base64Cursor = cursorMatch[1];
                // Apply the cursor style directly to the canvas
                canvas.style.cursor = `url('data:image/svg+xml;base64,${base64Cursor}'), auto`;
                console.log('[GlobeMap] Applied cursor style directly to canvas element');
              }
            }
          }
        }, 50); // Small delay to ensure DOM updates are complete
      }, fadeOutDuration);
      
    }, instructionsShowTime);
    
    return () => clearTimeout(startFadeTimer);
  }, [showMapInstructions]);

  return (
    <div className="map-container-wrapper" style={{ 
      width: '100%', 
      height: '100%',
      position: 'relative',
      border: '1.5px solid rgba(148, 163, 184, 0.525)',
      borderRadius: '10px', 
      overflow: 'hidden',
      boxShadow: `
        0 25px 50px -12px rgba(0, 0, 0, 0.25),
        0 0 20px rgba(173, 206, 243, 0.21),
        0 0 40px rgba(173, 206, 243, 0.135),
        0 0 45px rgba(173, 206, 243, 0.065),
        inset 0 0 20px rgba(173, 206, 243, 0.069)
      `
    }}>
      {/* Loading overlay with JellyTriangle animation */}
      {showLoadingOverlay && (
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{
            zIndex: 15,
            backgroundColor: `rgba(15, 23, 42, ${0.42 * loadingOverlayOpacity})`,
            backdropFilter: `blur(${8 * loadingOverlayOpacity}px)`,
            WebkitBackdropFilter: `blur(${8 * loadingOverlayOpacity}px)`,
            borderRadius: '10px',
            transition: 'opacity 500ms ease-out, background-color 500ms ease-out, backdrop-filter 500ms ease-out, -webkit-backdrop-filter 500ms ease-out',
            opacity: loadingOverlayOpacity,
            pointerEvents: 'auto'
          }}
        >
          <LoadingTriangle 
            size="27"
            color="rgb(173, 206, 243)"
            opacity={0.85}
            duration={2900}
            fadeOutDuration={400}
            delay={0}
          />
        </div>
      )}
      
      {/* Deployment Location Popup for new users */}
      {showLocationPopup && (
        <div className="absolute inset-0 z-20" style={{ pointerEvents: 'auto' }}>
          <DeploymentLocationPopup onClose={handleCloseLocationPopup} />
        </div>
      )}
      
      {/* Separate blur overlay that persists after popup closes until instructions complete */}
      {showBlurOverlay && (
        <div 
          className="absolute inset-0" 
          style={{ 
            zIndex: showLocationPopup ? 5 : 10,
            backgroundColor: `rgba(15, 23, 42, ${0.275 * blurOpacity})`,
            backdropFilter: `blur(${1.5 * blurOpacity}px)`,
            WebkitBackdropFilter: `blur(${1.5 * blurOpacity}px)`,
            borderRadius: '10px', 
            pointerEvents: 'auto', // Changed from 'none' to 'auto' to prevent click-through
            transition: 'opacity 1650ms ease-out, background-color 1650ms ease-out, backdrop-filter 1650ms ease-out, -webkit-backdrop-filter 1650ms ease-out',
            opacity: blurOpacity
          }}
        />
      )}
      
      {mapError && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(255,0,0,0.7)',
          color: 'white',
          padding: '10px',
          borderRadius: '10px',
          zIndex: 3, // Above blur overlay
          maxWidth: '80%',
          textAlign: 'center'
        }}>
          Error: {mapError}
        </div>
      )}
      
      {!webGLSupported && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(255,165,0,0.7)',
          color: 'white',
          padding: '10px',
          borderRadius: '4px',
          zIndex: 3, // Above blur overlay
          maxWidth: '80%',
          textAlign: 'center'
        }}>
          WebGL is not supported in your browser. The map cannot be displayed.
        </div>
      )}
      
      {/* Deployment Location Label with glass effect */}
      <div 
        className="deployment-location-label"
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          padding: '8px 14px',
          borderRadius: '2.5px',
          zIndex: 1, // Always below the city selection overlay
          color: 'rgba(210, 229, 243, 0.8)', // Pale blue color with slightly more blue tint and 85% opacity
          fontWeight: '200',
          letterSpacing: '0.05em',
          fontSize: '0.845rem',
          fontFamily: '"JetBrains Mono", "SF Mono", "Roboto Mono", Consolas, monospace',
          // Glass effect styling
          background: 'rgba(15, 23, 42, 0.47)', // Glassy semi-transparent background
          backgroundColor: 'rgba(15, 23, 42, 0.47)',
          backdropFilter: 'blur(4.4px)',
          WebkitBackdropFilter: 'blur(4.4px)',
          border: '1px solid rgba(59, 130, 246, 0.45)', // Blue border with low opacity
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.17), 0 0 10px rgba(120, 180, 255, 0.3)', // Subtle glow
          // Animation for appearance
          animation: 'fadeIn 0.5s ease-out forwards',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        <i 
          className="fi fi-rs-earth-americas transform -translate-y-[-2.635px] mr-[3.5px]"
          style={{
            fontSize: '16px',
            filter: 'drop-shadow(0 0 7px rgba(173, 206, 243, 0.66)) drop-shadow(0 0 14px rgba(173, 206, 243, 0.37)) drop-shadow(0 0 21px rgba(173, 206, 243, 0.42))'
          }}
        /> {/* Flaticon earth-americas icon with glow */}
        <span 
          className="text-blue-100/90 pointer-events-none select-none"
          style={{
            textShadow: `
              0 0 7px rgba(173, 206, 243, 0.76),
              0 0 14px rgba(173, 206, 243, 0.37),
              0 0 21px rgba(173, 206, 243, 0.42)
            `
          }}
        >
          Deployment Location
        </span>
      </div>
      
      {/* Randomize Location Button - positioned underneath deployment location label */}
      <div
        style={{
          position: 'absolute',
          top: '60px', // Position below the deployment location label
          left: '12px', // Align with deployment location label
          zIndex: 1, // Same z-index as deployment location label
          pointerEvents: 'none' // Allow clicks to pass through to the button only
        }}
      >
        <div 
          className="randomize-location-button"
          style={{
            padding: '6.7px 13.05px',
            borderRadius: '3px', // Match the map controls border radius
            color: 'rgb(182, 224, 249)', // Pale blue color with slightly more blue tint
            fontWeight: '500', // Slightly bolder to indicate it's interactive
            letterSpacing: '0.03em',
            fontSize: '0.83rem',
            fontFamily: '"JetBrains Mono", "SF Mono", "Roboto Mono", Consolas, monospace',
            textShadow: '0 1px 1px rgba(0, 0, 0, 0.25), 0 0 2px rgba(0, 0, 0, 0.15)', // Subtle text shadow for better readability
            cursor: 'pointer',
            pointerEvents: 'auto', // Ensure button is clickable
            // Glass effect styling to match map controls
            background: 'rgba(30, 41, 59, 0.28)', // Match map controls background
            backgroundColor: 'rgba(30, 41, 59, 0.28)', // Match map controls background
            backdropFilter: 'blur(7px)',
            WebkitBackdropFilter: 'blur(7px)',
            border: '1px solid rgba(59, 130, 246, 0.45)', // Match map controls border
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 0 10px rgba(120, 180, 255, 0.2)', // Match map controls shadow
            // Animation for appearance
            animation: 'fadeIn 0.5s ease-out forwards',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center', // Center content horizontally
            gap: '6px',
            transition: 'all 0.2s ease-in-out',
            width: 'fit-content', // Ensure the button width fits its content
          }}
          onClick={() => {
            console.log('Randomize location button clicked');
            // Use the selectRandomCity function with animation
            selectRandomCity(true);
          }}
          onMouseEnter={(e) => {
            // Apply a darker blue tone (15% darker than the original hover state)
            e.currentTarget.style.backgroundColor = 'rgba(50, 110, 210, 0.3)'; // Darker blue tone
            e.currentTarget.style.border = '1px solid rgba(59, 130, 246, 0.7)'; // Slightly more visible border
            console.log('Randomize button hover with darker blue tone');
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(30, 41, 59, 0.28)'; // Reset to match map controls background
            e.currentTarget.style.border = '1px solid rgba(59, 130, 246, 0.45)';
            console.log('Randomize button hover end');
          }}
        >
          <img 
            src="/stack-sharp.svg" 
            alt="Stack" 
            style={{ 
              width: '14px', 
              height: '14px',
              marginRight: '3.5px',
              filter: 'brightness(0) saturate(100%) invert(89%) sepia(21%) saturate(619%) hue-rotate(178deg) brightness(102%) contrast(97%)' 
            }} 
          />
          Randomize
          {/* Alternative: Randomize deployment */}
        </div>
      </div>
      
      <div 
        ref={mapContainer} 
        className="map-container"
        style={{ 
          width: '100%', 
          height: '100%',
          position: 'absolute', // Ensure position is set for z-index context
          zIndex: 0, // Base layer
          top: 0,
          left: 0
        }} 
      />

      {/* Glass panel overlay */}
      {/* Note: zIndex: 1, defined via className or style */}  
      <div 
        className="glass-panel-overlay"
        // Disabled for performance testing: set display: none to remove glass overlay
        style={{ 
          display: 'none', // <--- Disable glass overlay for performance testing
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
          borderRadius: '9.5px', 
          background: 'rgba(173, 216, 230, 0.16)',
          backdropFilter: 'blur(0.16px)',
          WebkitBackdropFilter: 'blur(0.16px)',
          boxShadow: 'inset 0 0 62px rgba(120, 180, 255, 0.85)'
        }}
      />
      
      {/* Grid overlay matching DitheredImage grid pattern */}
      <div 
        className="map-grid-overlay"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0.5, // Above map (0) but below all UI elements (1+)
          pointerEvents: 'none',
          borderRadius: '9.5px',
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px),
            repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(173, 206, 243, 0.35) 19px, rgba(173, 206, 243, 0.35) 20px)
          `,
          opacity: 0.82 // Slightly higher opacity for visibility on light map colors
        }}
      />
      
      {/* City Selection Focus Overlay */}  
      {showCitySelection && (
        <div
          className="absolute inset-0 city-selection-focus-overlay"
          style={{
            zIndex: 2,
            backgroundColor: 'rgba(15, 23, 42, 0.535)',
            backdropFilter: 'blur(3px)',
            WebkitBackdropFilter: 'blur(3px)',
            borderRadius: '9.5px', 
            pointerEvents: 'auto',
            transition: 'opacity 1650ms ease-out, background-color 1650ms ease-out, backdrop-filter 1650ms ease-out, -webkit-backdrop-filter 1650ms ease-out',
            opacity: 1,
            boxShadow: 'inset 0 0 18px rgba(4, 33, 74, 0.4)' // Added inner glow for polish
          }}
          onClick={() => {
            console.log('City Selection Focus Overlay clicked, closing panel.');
            handleCloseCitySelection();
          }}
        />
      )}
      
      {/* City Selection Panel - positioned at the bottom */}  
      <div
        style={{
          position: 'absolute',
          top: '55%',
          transform: 'translateY(-50%)',
          left: '12px',
          right: '12px',
          zIndex: 5, // Above the blur overlay (2) and deployment location (1-4)
          pointerEvents: 'auto' // Ensure the panel is interactive
        }}
      >
        <CitySelectionPanel 
          cities={selectedCities} 
          countryName={selectedCountry} 
          visible={showCitySelection}
          onClose={handleCloseCitySelection}
          onCitySelected={onCitySelected}
          onLoadingChange={(isLoading, isLoadingComplete) => {
            console.log(`[GlobeMap] City loading state changed: loading=${isLoading}, complete=${isLoadingComplete}`);
            
            // Only notify parent that cities are ready when loading is complete
            if (!isLoading && isLoadingComplete && onCitiesDisplayed) {
              console.log('[GlobeMap] Cities fully loaded, notifying parent for:', selectedCountry);
              onCitiesDisplayed(true, selectedCountry);
            }
          }}
        />
      </div>
      
      {/* Map Instructions - shown after popup closes */}
      <MapInstructions visible={showMapInstructions} />
      
      {/* Agent Info Panel - positioned in bottom right corner */}
      <div
        style={{
          position: 'absolute',
          bottom: '7px',
          right: '7px',
          zIndex: 1, // Same as deployment location label
          pointerEvents: 'auto',
          minWidth: '340px',
          maxWidth: '550px'
        }}
      >
        <AgentInfoPanel 
          agentInfo={agentInfo}
          selectedAgentSystem={selectedAgentSystem}
          agentSystemInfo={agentSystemInfo}
          onTooltipShow={(e, text) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setAgentTooltip({
              show: true,
              text: text,
              position: { 
                x: rect.left - 280, // Position to the left of the icon
                y: rect.top - 50 // Position above
              }
            });
          }}
          onTooltipHide={() => {
            setAgentTooltip({ ...agentTooltip, show: false });
          }}
        />
      </div>
      
      {/* Agent System Tooltip */}
      {agentTooltip.show && (
        <div 
          className="fixed bg-slate-900/95 text-blue-300/90 px-4 py-3 rounded-md text-sm shadow-xl border border-slate-700/50 backdrop-blur-md z-[100]"
          style={{ 
            left: `${agentTooltip.position.x}px`, 
            top: `${agentTooltip.position.y}px`, 
            maxWidth: '280px',
            pointerEvents: 'none' 
          }}
        >
          {agentTooltip.text.split('\n').map((line, index) => {
            if (line === 'Active Models') {
              return (
                <div key={index} className="mt-4">
                  <div className="text-blue-200/90 font-medium text-xs">{line}</div>
                  <div className="border-t border-blue-300/20 mt-1 mb-2 w-full"></div>
                </div>
              );
            } else if (line.includes('Orchestrator:') || line.includes('Operator:')) {
              const [label, value] = line.split(':');
              return (
                <div key={index} className="text-blue-300/70 text-xs">
                  <span className="font-light">{label}:</span>
                  <span className="font-semibold">{value}</span>
                </div>
              );
            } else if (line.includes('-'.repeat(12))) {
              return null; // Skip the dashes line
            } else {
              return <div key={index}>{line}</div>;
            }
          })}
        </div>
      )}
    </div>
  );
};

export default GlobeMap;
