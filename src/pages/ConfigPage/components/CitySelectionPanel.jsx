import React, { useState, useEffect, useCallback, useRef } from 'react';
import countryCodeMap from '../../../data/countryCodes.json';
import { X } from 'lucide-react'; // Import X icon from lucide-react
import SkeletonLoader from '../../../components/ui/SkeletonLoader'; // Import the SkeletonLoader component

/**
 * CitySelectionPanel - Displays city options for selection after a country is clicked
 * 
 * @param {Object[]} cities - Array of city objects to display
 * @param {string} countryName - Name of the country these cities belong to
 * @param {boolean} visible - Whether the panel is visible
 * @param {function} onClose - Function to call when the panel is closed
 * @param {function} onLoadingChange - Function to call when loading state changes
 * @param {function} onCitySelected - Function to call when a city is selected
 */
const CitySelectionPanel = ({ cities = [], countryName = '', visible = false, onClose, onLoadingChange, onCitySelected }) => {
  const [selectedCityIndex, setSelectedCityIndex] = useState(null);
  const [loading, setLoading] = useState(true); // Controls skeleton visibility
  const [loadingComplete, setLoadingComplete] = useState(false); // Controls content fade-in animation
  const [imagesLoaded, setImagesLoaded] = useState(0); // Track number of loaded images
  const loadingCompleteRef = useRef(false); // Ref to prevent multiple completions
  
  // Scale factor for the individual city cards - easily adjustable
  const CITY_CARD_SCALE_FACTOR = 0.915;
  
  // Local city images
  const cityImages = [
    '/city1.jpg',
    '/city2.jpg',
    '/city3.webp'
  ];
  
  // Get country code for a city
  const getCountryCode = (city) => {
    if (!city || !city.country) return '';
    return countryCodeMap[city.country] || city.country.substring(0, 2).toUpperCase();
  };

  // Wrap completeLoading in useCallback to stabilize its reference
  const completeLoading = useCallback(() => {
    // Ensure it only runs the logic once using the ref
    if (loadingCompleteRef.current) {
      console.log('[CitySelectionPanel] completeLoading called but already completed, skipping.');
      return;
    }
    loadingCompleteRef.current = true; // Mark as executed

    console.log('[CitySelectionPanel] Initiating loading completion sequence.');
    setLoading(false); // Stop showing skeleton
    
    // Small delay before marking loading as complete for animation purposes
    setTimeout(() => {
      setLoadingComplete(true); // Trigger fade-in animation
      console.log('[CitySelectionPanel] Content fade-in animation triggered.');
      
      // Notify parent component that loading is complete
      if (onLoadingChange && typeof onLoadingChange === 'function') {
        console.log('[CitySelectionPanel] Notifying parent that loading is complete');
        onLoadingChange(false, true); // loading=false, loadingComplete=true
      }
      
          // If we already have a selected city, keep it selected
      if (selectedCityIndex !== null && selectedCityIndex < cities.length) {
        console.log(`[CitySelectionPanel] Preserving previously selected city index ${selectedCityIndex}`);
        // Store the selection in the ref
        selectedCityRef.current = selectedCityIndex;
        
        // Notify parent component about the preserved selected city
        if (onCitySelected && typeof onCitySelected === 'function') {
          console.log('[CitySelectionPanel] Notifying parent about preserved city:', cities[selectedCityIndex]);
          onCitySelected(cities[selectedCityIndex]);
        }
      }
      // Otherwise auto-select a random city after loading and animation starts
      else if (cities.length > 0) {
          const randomIndex = Math.floor(Math.random() * cities.length);
          setSelectedCityIndex(randomIndex);
          // Store the selection in the ref
          selectedCityRef.current = randomIndex;
          
          console.log(`[CitySelectionPanel] Auto-selected city index ${randomIndex}: ${cities[randomIndex]?.name || 'unknown'}`);
          
          // Notify parent component about auto-selected city
          if (onCitySelected && typeof onCitySelected === 'function') {
            console.log('[CitySelectionPanel] Notifying parent about auto-selected city:', cities[randomIndex]);
            onCitySelected(cities[randomIndex]);
          }
      } else {
          console.log('[CitySelectionPanel] No cities available to auto-select.');
      }
    }, 50); // Short delay for smooth transition

  }, [cities, onLoadingChange, onCitySelected]); // Dependencies for auto-selection logic and loading notification

  // Use useRef to store previous values for comparison
  const prevCitiesRef = useRef([]);
  const prevVisibleRef = useRef(visible);
  const citiesChanged = useRef(false);
  
  // Initialize the selectedCityRef
  const selectedCityRef = useRef(selectedCityIndex);
  
  // Check if cities array has changed
  useEffect(() => {
    // Only consider it a change if the city names or count has changed
    if (cities.length !== prevCitiesRef.current.length || 
        JSON.stringify(cities.map(c => c.name)) !== JSON.stringify(prevCitiesRef.current.map(c => c.name))) {
      console.log('[CitySelectionPanel] Cities array has changed');
      citiesChanged.current = true;
      prevCitiesRef.current = [...cities]; // Store new cities
    }
  }, [cities]);
  
  // Start loading sequence when cities change or panel becomes visible (with optimization)
  useEffect(() => {
    let loadingTimer; // Define timer variable here
    
    // Only trigger loading if:
    // 1. Cities array changed (first render or actual change)
    // 2. Visibility changed from false to true
    // 3. We have cities and are visible
    const visibilityChanged = visible !== prevVisibleRef.current;
    const becameVisible = visible && !prevVisibleRef.current;
    
    if ((citiesChanged.current || becameVisible) && cities.length > 0 && visible) {
      console.log('[CitySelectionPanel] Starting loading sequence - cities changed or became visible');
      
      // Reset states for new loading sequence
      loadingCompleteRef.current = false; 
      setLoading(true);
      setLoadingComplete(false);
      setImagesLoaded(0); // Reset image counter
      
      // Notify parent component that loading has started
      if (onLoadingChange && typeof onLoadingChange === 'function') {
        console.log('[CitySelectionPanel] Notifying parent that loading has started');
        onLoadingChange(true, false); // loading=true, loadingComplete=false
      }

      // Timer to ensure loading state ends after a minimum duration
      loadingTimer = setTimeout(() => {
        console.log('[CitySelectionPanel] Minimum loading timer (1.4s) complete.');
        // Force completion if not already done by image loading effect
        completeLoading(); 
      }, 1400);
      
      // Reset the change flag after handling it
      citiesChanged.current = false;
      
    } else if (visibilityChanged && !visible) {
        // Reset state if panel becomes invisible
        console.log('[CitySelectionPanel] Panel hidden, resetting state.');
        loadingCompleteRef.current = false;
        setLoading(true);
        setLoadingComplete(false);
        setImagesLoaded(0);
        // Keep the selectedCityRef but just hide it visually
        // This allows us to restore it when panel becomes visible again
        setSelectedCityIndex(null);
    } else if (cities.length > 0 && visible && !loading && !loadingComplete && !loadingCompleteRef.current) {
        // Handle case where we need to show content but not reload
        console.log('[CitySelectionPanel] Panel re-rendered but no need to restart loading');
        // Just complete loading immediately
        completeLoading();
    }
    
    // Update previous visible state for next comparison
    prevVisibleRef.current = visible;
    
    // Cleanup function
    return () => {
      if (loadingTimer) {
          console.log('[CitySelectionPanel] Cleaning up loading timer on unmount/dep change.');
          clearTimeout(loadingTimer);
      }
    };
  }, [cities, visible, completeLoading, loading, loadingComplete]); // Include loading states

  // Effect to complete loading when all images are loaded (potentially before the timer)
  useEffect(() => {
    // Ensure we have cities and haven't already completed loading
    if (imagesLoaded === cities.length && cities.length > 0 && !loadingCompleteRef.current) {
      console.log('[CitySelectionPanel] All images reported loaded, completing loading sequence early.');
      completeLoading(); // Call memoized completeLoading
    }
  }, [imagesLoaded, cities.length, completeLoading]); // Include completeLoading
  
  // Effect to restore selected city when loading is complete
  useEffect(() => {
    // When loading completes, check if we need to restore a previously selected city
    if (!loading && loadingComplete && selectedCityRef.current !== null && selectedCityRef.current !== selectedCityIndex) {
      console.log(`[CitySelectionPanel] Restoring previously selected city index ${selectedCityRef.current}`);
      
      // Only restore if the index is valid for the current cities array
      if (selectedCityRef.current < cities.length) {
        setSelectedCityIndex(selectedCityRef.current);
      } else if (cities.length > 0) {
        // If the previous index is invalid but we have cities, select the first one
        console.log(`[CitySelectionPanel] Previous index ${selectedCityRef.current} is invalid, selecting index 0 instead`);
        setSelectedCityIndex(0);
        selectedCityRef.current = 0;
      }
    }
  }, [loading, loadingComplete, cities.length, selectedCityIndex]);

  // Handle city selection
  const handleCitySelect = (index) => {
    if (loading) return; // Prevent selection during loading
    console.log(`[CitySelectionPanel] User selected city index ${index}: ${cities[index]?.name || 'unknown'}`);
    setSelectedCityIndex(index);
    // Update the ref
    selectedCityRef.current = index;
    
    // Notify parent component about selected city
    if (onCitySelected && typeof onCitySelected === 'function' && cities[index]) {
      console.log('[CitySelectionPanel] Notifying parent about selected city:', cities[index]);
      onCitySelected(cities[index]);
    }
  };

  // Get image for a city based on its index
  const getCityImage = (index) => {
    // Use modulo to cycle through available images if there are more cities than images
    const imageIndex = index % cityImages.length;
    // No console log here to avoid spamming during render
    return cityImages[imageIndex];
  };

  // Handle image load success
  const handleImageLoad = useCallback((index) => {
    console.log(`[CitySelectionPanel] Image loaded successfully for city index ${index}`);
    setImagesLoaded(prev => prev + 1);
  }, []); // No dependencies needed

  // Handle image load error
  const handleImageError = useCallback((index, e) => {
    console.error(`[CitySelectionPanel] Error loading image for city index ${index}:`, e.target?.src);
    
    // Try to set a fallback image (can be the same default for all errors)
    if (e.target) {
      console.log(`[CitySelectionPanel] Setting fallback image for city index ${index}`);
      e.target.onerror = null; // Prevent potential infinite loop if fallback also fails
      e.target.src = '/city1.jpg'; // Use a reliable default fallback
    }
    
    // Count this as 'loaded' (or resolved) to allow loading completion
    setImagesLoaded(prev => prev + 1);
  }, []); // No dependencies needed

  // If no cities or not visible, don't render the main panel content
  if (!visible || cities.length === 0) {
    return null;
  }

  return (
    <div
      className="relative city-selection-panel rounded-md border border-slate-700/50 pt-[19.5px] pr-[22.8px] pb-[22.8px] pl-[22.8px] mb-4 mx-auto"
      style={{
        background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.56), rgba(15, 23, 42, 0.49))',
        backdropFilter: 'blur(5.5px)',
        width: 'fit-content', // Make the container width adapt to content
        maxWidth: '96.5%', // Prevent it from being too wide on small screens
        boxShadow: 'inset 0 0 20px rgba(147, 197, 253, 0.15), inset 0 0 10px rgba(147, 197, 253, 0.1)',
        // Inline the fadeIn animation
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease-out',
      }}
    >
      {/* Close button - subtle "x" in the top-right corner */}
      <button
        onClick={onClose}
        className="absolute bottom-0.5 right-0.5 text-blue-300/[0.405] hover:text-blue-300/60 transition-colors duration-200 rounded-full p-1 hover:bg-slate-700/30"
        style={{ 
          zIndex: 10,
          transform: 'scale(0.9)', // Make it slightly smaller for subtlety
          textShadow: `
            0 0 5px rgba(147, 197, 253, 0.17),
            0 0 8.5px rgba(147, 197, 253, 0.12),
            0 0 12px rgba(147, 197, 253, 0.06)
          `
        }}
        aria-label="Return to map view"
      >
        <X size={16} strokeWidth={1.5} />
      </button>
      {/* Country Name Tag - Bottom Left */}
      <div 
        className="absolute bottom-1 left-1.5 text-blue-300/[0.375] text-xs font-medium pointer-events-none"
        style={{
          textShadow: `
            0 0 5px rgba(147, 197, 253, 0.17),
            0 0 8.5px rgba(147, 197, 253, 0.12),
            0 0 12px rgba(147, 197, 253, 0.06)
          `
        }}
      >
        {countryName}
      </div>

      <div className="flex gap-[0px] justify-center" style={{ marginTop: '2px', marginBottom: '2px' }}>
        {cities.map((city, index) => (
          <div
            key={`${city.name}-${index}`}
            className={`city-option flex-shrink-0 w-72 backdrop-blur-xl rounded-md border transition-all duration-300 cursor-pointer overflow-hidden relative ${ 
              selectedCityIndex === index && !loading
                ? 'border-blue-200/[0.45] shadow-[0_0_12px_rgba(191,219,254,0.25),0_0_24px_rgba(191,219,254,0.15),0_4px_16px_rgba(0,0,0,0.2),inset_0_0_6px_rgba(191,219,254,0.2)]' // Selected with pale blue glow
                : 'border-slate-500/30 hover:border-slate-400/40 shadow-[0_4px_24px_rgba(0,0,0,0.2)]' // Metallic glass border
            }`}
            style={{ 
              transform: `scale(${CITY_CARD_SCALE_FACTOR})`, 
              transformOrigin: 'center center',
              background: selectedCityIndex === index && !loading
                ? `linear-gradient(135deg, 
                    rgba(122, 137, 158, 0.285) 0%, 
                    rgba(132, 166, 185, 0.23) 50%,
                    rgba(199, 209, 213, 0.17) 100%)`
                : `linear-gradient(135deg, 
                    rgba(71, 85, 105, 0.15) 0%, 
                    rgba(51, 65, 85, 0.12) 50%,
                    rgba(30, 41, 59, 0.15) 100%)`,
              backdropFilter: 'blur(20px) saturate(1.5)',
              boxShadow: selectedCityIndex === index && !loading 
                ? `0 0 8px rgba(191, 219, 254, 0.15),
                   0 0 16px rgba(191, 219, 254, 0.08),
                   0 4px 16px rgba(0, 0, 0, 0.2),
                   inset 0 1px 0 0 rgba(255, 255, 255, 0.12),
                   inset 0 -1px 0 0 rgba(0, 0, 0, 0.25)`
                : '0 4px 24px rgba(0, 0, 0, 0.2), inset 0 1px 0 0 rgba(255, 255, 255, 0.06), inset 0 -1px 0 0 rgba(0, 0, 0, 0.15)'
            }}
            onClick={() => !loading && handleCitySelect(index)} // Disable click during loading
          >
            {/* Metallic-glass hybrid overlay */}
            {selectedCityIndex === index && !loading ? (
              <>
                {/* Selected state - enhanced metallic glass with pale blue glow overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-200/[0.03] via-transparent to-blue-200/[0.04] pointer-events-none"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/[0.05] via-transparent to-transparent pointer-events-none"></div>
                
                {/* Glass shine effect */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.1) 0%, transparent 40%)'
                  }}
                />
                
                {/* Brushed metal texture for selected */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-[0.05]"
                  style={{
                    backgroundImage: `repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 1px,
                      rgba(191, 219, 254, 0.12) 1px,
                      rgba(191, 219, 254, 0.12) 2px
                    )`,
                    backgroundSize: '4px 100%'
                  }}
                />
              </>
            ) : (
              <>
                {/* Unselected state - subtle metallic glass */}
                {/* Metallic sheen base */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-300/[0.04] via-transparent to-slate-800/[0.06] pointer-events-none"></div>
                
                {/* Glass reflection */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.04) 0%, transparent 50%)'
                  }}
                />
                
                {/* Metallic edge highlights */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-slate-100/10 to-transparent pointer-events-none"></div>
                <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-slate-100/[0.06] via-transparent to-transparent pointer-events-none"></div>
                
                {/* Brushed metal texture */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-[0.08]"
                  style={{
                    backgroundImage: `repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 1px,
                      rgba(255, 255, 255, 0.1) 1px,
                      rgba(255, 255, 255, 0.1) 2px
                    )`,
                    backgroundSize: '4px 100%'
                  }}
                />
              </>
            )}
            <div className="flex p-5 relative">
              {/* Top right corner radial dot pattern - aesthetic element for all options */}
              {!loading && (
                <div className="absolute top-0 right-0 pointer-events-none z-10 overflow-hidden rounded-bl-2xl">
                  <div 
                    className="relative w-[120px] h-[90px]"
                    style={{
                      background: `
                        radial-gradient(
                          circle at top right,
                          transparent 0%,
                          transparent 65%,
                          rgba(148, 163, 184, 0) 65%,
                          rgba(148, 163, 184, 0) 100%
                        )
                      `,
                      maskImage: `
                        radial-gradient(
                          circle at top right,
                          black 0%,
                          transparent 70%
                        )
                      `,
                      WebkitMaskImage: `
                        radial-gradient(
                          circle at top right,
                          black 0%,
                          transparent 70%
                        )
                      `
                    }}
                  >
                    {/* Dot pattern overlay */}
                    <div 
                      className="absolute inset-0"
                      style={{
                        backgroundImage: `
                          radial-gradient(circle, rgba(148, 163, 184, 0.25) 1px, transparent 1px)
                        `,
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 4px 4px',
                        opacity: 0.6,
                        filter: 'blur(0.3px)'
                      }}
                    />
                    {/* Additional subtle glow */}
                    <div 
                      className="absolute top-0 right-0 w-full h-full"
                      style={{
                        background: `
                          radial-gradient(
                            circle at top right,
                            rgba(148, 163, 184, 0.067) 0%,
                            transparent 50%
                          )
                        `
                      }}
                    />
                  </div>
                </div>
              )}
              
              {/* Bottom right corner ring accent - only show on selected city */}
              {selectedCityIndex === index && !loading && (
                <div className="absolute bottom-3 right-3 pointer-events-none z-10">
                  <div className="relative w-[9.7px] h-[9.7px]">
                    {/* Outer ring with glow */}
                    <div 
                      className="absolute inset-0 rounded-full border border-blue-200/25"
                      style={{
                        boxShadow: `
                          0 0 5px rgba(191, 219, 254, 0.45),
                          0 0 9.5px rgba(191, 219, 254, 0.30),
                          inset 0 0 2px rgba(191, 219, 254, 0.25)
                        `
                      }}
                    ></div>
                    {/* Inner subtle highlight */}
                    <div className="absolute inset-[1px] rounded-full border border-blue-100/10"></div>
                  </div>
                </div>
              )}
              
              {/* City thumbnail - show skeleton during loading */}
              <div className="w-[88px] h-[70px] flex-shrink-0 rounded-[5px] relative">
                {loading ? (
                  <SkeletonLoader 
                    variant="image" 
                    className="absolute inset-0" 
                    borderRadius="0.375rem"
                  />
                ) : (
                  <div 
                    className={`w-full h-full ${loadingComplete ? 'content-loaded' : ''}`}
                    style={{ opacity: loadingComplete ? 1 : 0 }} // Start with opacity 0
                  >
                    {/* Glass panel container */}
                    <div className="relative w-full h-full">
                      {/* Subtle depth shadow */}
                      <div 
                        className="absolute inset-0 rounded-[5px]"
                        style={{
                          background: 'rgba(0, 0, 0, 0.15)',
                          transform: 'translate(1px, 1px)',
                          filter: 'blur(2px)',
                        }}
                      />
                      
                      {/* Main glass container */}
                      <div className={`absolute inset-0 rounded-[5px] overflow-hidden ${
                        selectedCityIndex === index ? 'ring-1 ring-blue-200/[0.65]' : ''
                      }`}
                        style={{
                          background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                          boxShadow: `
                            0 1px 3px rgba(0, 0, 0, 0.3),
                            inset 0 1px 1px rgba(255, 255, 255, 0.3),
                            inset 0 -1px 1px rgba(0, 0, 0, 0.2)
                          `,
                        }}
                      >
                        {/* Image container */}
                        <div className="absolute inset-[1px] rounded-[4px] overflow-hidden">
                          <img 
                            src={getCityImage(index)} 
                            alt={`${city.name} thumbnail`}
                            className="w-full h-full object-cover transition-opacity duration-300"
                            style={{ opacity: loadingComplete ? 0.85 : 0 }}
                            onLoad={() => handleImageLoad(index)}
                            onError={(e) => handleImageError(index, e)}
                          />
                          
                          {/* Blue tint overlay */}
                          <div 
                            className="absolute inset-0 bg-blue-900/30 mix-blend-overlay transition-opacity duration-300"
                            style={{ 
                              opacity: loadingComplete ? 1 : 0
                            }}
                          />
                        </div>
                        
                        {/* Primary glass reflection overlay */}
                        <div 
                          className="absolute inset-0 rounded-[5px] pointer-events-none"
                          style={{
                            background: `
                              linear-gradient(115deg, 
                                rgba(255, 255, 255, 0.4) 0%, 
                                rgba(255, 255, 255, 0.1) 25%, 
                                transparent 35%, 
                                transparent 65%, 
                                rgba(255, 255, 255, 0.05) 75%, 
                                rgba(255, 255, 255, 0.15) 100%)
                            `,
                            opacity: 0.7,
                          }}
                        />
                        
                        {/* Secondary reflection streaks */}
                        <div 
                          className="absolute inset-0 rounded-[5px] pointer-events-none"
                          style={{
                            background: `
                              linear-gradient(45deg, 
                                transparent 40%, 
                                rgba(147, 197, 253, 0.3) 45%, 
                                rgba(147, 197, 253, 0.1) 50%, 
                                transparent 55%)
                            `,
                            opacity: 0.6,
                          }}
                        />
                        
                        {/* Bright spot reflection */}
                        <div 
                          className="absolute top-[15%] left-[20%] w-[30%] h-[30%] pointer-events-none"
                          style={{
                            background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.5) 0%, transparent 70%)',
                            filter: 'blur(1px)',
                          }}
                        />
                        
                        {/* Edge highlights */}
                        <div 
                          className="absolute inset-0 rounded-[5px] pointer-events-none"
                          style={{
                            boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.2)',
                          }}
                        />
                        
                        {/* Top edge highlight */}
                        <div 
                          className="absolute top-0 left-[10%] right-[10%] h-[1px]"
                          style={{
                            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
                          }}
                        />
                        
                        {/* Bottom edge shadow */}
                        <div 
                          className="absolute bottom-0 left-[10%] right-[10%] h-[1px]"
                          style={{
                            background: 'linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.4), transparent)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* City info to the right - show skeletons during loading */}
              <div className="ml-4 flex flex-col justify-center min-w-0">
                {loading ? (
                  <>
                    <SkeletonLoader 
                      variant="title" 
                      width="140px" 
                      height="1.25rem" 
                      className="mb-2"
                    />
                    <SkeletonLoader 
                      variant="text" 
                      width="120px" 
                      height="1rem"
                    />
                  </>
                ) : (
                  <div 
                    className={`transition-opacity duration-300 ${loadingComplete ? 'opacity-100' : 'opacity-0'}`} // Use opacity class
                  >
                    <div 
                      className="text-blue-200/[0.82] text-lg font-normal truncate"
                      style={{
                        textShadow: `
                          0 0 3px rgba(147, 197, 253, 0.10),
                          0 0 5.2px rgba(147, 197, 253, 0.07),
                          0 0 6px rgba(147, 197, 253, 0.04)
                        `
                      }}
                    >
                      {city.name}
                      <span className="text-blue-200/[0.68] text-sm font-normal ml-1">, {getCountryCode(city)}</span>
                    </div>
                    <div 
                      className="text-slate-400/[0.9] text-sm mt-2"
                    >
                      <span 
                        style={{
                          textShadow: `
                            0 0 3.2px rgba(147, 197, 253, 0.15),
                            0 0 4.5px rgba(147, 197, 253, 0.11),
                            0 0 6.5px rgba(147, 197, 253, 0.055)
                          `
                        }}
                      >
                        Population:
                      </span> {city.population.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Country name at the bottom */}
      <div className="mt-4 text-center translate-y-[2px] pointer-events-none">
        <span 
          className="text-blue-300/[0.375] text-base font-medium"
          style={{
            textShadow: `
              0 0 5px rgba(147, 197, 253, 0.17),
              0 0 8.5px rgba(147, 197, 253, 0.12),
              0 0 12px rgba(147, 197, 253, 0.06)
            `
          }}
        >
          City Selection
        </span>
      </div>
    </div>
  );
};

export default CitySelectionPanel;
