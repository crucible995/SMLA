import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

/**
 * Recent Deployments Panel component for ConfigPage
 * Displays recent AI deployments with their statistics
 * @param {Object} props
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.showEmptyState - Force showing the empty state (for development/testing)
 */
const RecentDeploymentsPanel = ({ className = '', showEmptyState = false }) => {
  const [recentDeployments, setRecentDeployments] = useState([]);

  // Helper functions for calculating values - adapted from LandingPage
  const calculateCasualties = () => {
    const randomVal = Math.random();
    
    if (randomVal < 0.45) {
      return Math.floor(Math.random() * 12) + 8; // 8-19 range
    } else if (randomVal < 0.75) { 
      return Math.floor(Math.random() * 27) + 9; // 9-35 range
    } else {
      return Math.floor(Math.random() * 36) + 5; // 5-40 range
    }
  };
  
  const calculateInjuries = (casualties) => {
    const isCorrelated = Math.random() < 0.5;
    
    if (isCorrelated) {
      // Calculate injuries as 15-40% of casualties (60-85% less)
      const percentage = Math.random() * 0.25 + 0.15; // 0.15-0.40
      return Math.max(5, Math.floor(casualties * percentage));
    } else {
      return Math.floor(Math.random() * 16) + 5; // 5-20 range
    }
  };
  
  const calculateDays = (casualties) => {
    // 5-15 casualties: 3-4 days
    // 16-35 casualties: 4-7 days
    // 36-50 casualties: 5-9 days
    if (casualties >= 5 && casualties <= 15) {
      return Math.floor(Math.random() * 2) + 3; // 3-4 range
    } else if (casualties >= 16 && casualties <= 35) {
      return Math.floor(Math.random() * 4) + 4; // 4-7 range
    } else {
      return Math.floor(Math.random() * 5) + 5; // 5-9 range
    }
  };
  
  const generateDeploymentData = (id, location) => {
    const casualties = calculateCasualties();
    const injuries = calculateInjuries(casualties);
    const days = calculateDays(casualties);
    
    return {
      id,
      location,
      casualties,
      injuries,
      days
    };
  };

  // Generate sample deployment data
  useEffect(() => {
    if (showEmptyState) {
      console.log('[RecentDeploymentsPanel] Showing empty state (no deployments)');
      setRecentDeployments([]);
      return;
    }
    
    console.log('[RecentDeploymentsPanel] Generating sample deployment data');
    
    // List of sample locations
    const locationOptions = [
      { id: 1, location: "Berlin, Germany" },
      { id: 2, location: "Tokyo, Japan" },
      { id: 3, location: "New York, USA" },
      { id: 4, location: "Sydney, Australia" },
      { id: 5, location: "Paris, France" },
      { id: 6, location: "São Paulo, Brazil" },
      { id: 7, location: "Cairo, Egypt" },
      { id: 8, location: "Mumbai, India" },
      { id: 9, location: "London, UK" },
      { id: 10, location: "Singapore" }
    ];
    
    // Randomly select 4 locations from the options
    const shuffledLocations = [...locationOptions].sort(() => 0.5 - Math.random());
    const selectedLocations = shuffledLocations.slice(0, 4);
    
    // Determine if we should have one high-casualty deployment (35% chance)
    const includeHighCasualtyDeployment = Math.random() < 0.35;
    let highCasualtyIndex = -1;
    
    if (includeHighCasualtyDeployment) {
      // Randomly select one of the deployments to have high casualties
      highCasualtyIndex = Math.floor(Math.random() * selectedLocations.length);
    }
    
    // Generate data for the selected locations
    const selectedDeployments = selectedLocations.map((loc, index) => {
      if (index === highCasualtyIndex) {
        // Generate a high casualty count between 50 and 120 for this one deployment
        const highCasualties = Math.floor(Math.random() * 71) + 50; // 50-120 range
        const injuries = calculateInjuries(highCasualties);
        const days = calculateDays(highCasualties);
        
        return {
          id: loc.id,
          location: loc.location,
          casualties: highCasualties,
          injuries,
          days
        };
      } else {
        // Normal casualty calculation for other deployments
        return generateDeploymentData(loc.id, loc.location);
      }
    });
    
    console.log('[RecentDeploymentsPanel] Generated deployment data:', selectedDeployments);
    setRecentDeployments(selectedDeployments);
  }, [showEmptyState]);

  const handleDeploymentClick = (deployment) => {
    console.log(`[RecentDeploymentsPanel] Deployment clicked:`, deployment);
  };

  return (
    <div className={`recent-deployments-panel ${className}`}>
      <div className="bg-slate-800/[0.155] backdrop-blur-md rounded-xl border border-slate-700/[0.325] shadow-lg overflow-hidden h-full">
        {/* Panel Header with icon */}
        <div className="px-4 py-3 border-b border-slate-700/[0.225] flex items-center">
          <Clock className="h-4 w-4 mr-2 opacity-50 text-blue-300" strokeWidth={2} style={{ boxShadow: '0 0 3.5px rgba(173, 206, 243, 0.18), 0 0 7px rgba(173, 206, 243, 0.115), 0 0 10.5px rgba(173, 206, 243, 0.078)' }} />
          <h3 className="text-blue-200/[0.72] text-sm font-light tracking-wide">Deployments</h3>
        </div>
        
        {recentDeployments.length > 0 ? (
          <>
            {/* Runtime Stats Header */}
            <div className="px-4 py-2 border-b border-slate-700/[0.125] bg-slate-800/[0.125] flex justify-between">
              <span className="text-slate-400/[0.675] text-xs font-light">Location</span>
              <span className="text-slate-400/[0.675] text-xs font-light">Simulated Runtime</span>
            </div>
            
            {/* Deployments List */}
            <div className="overflow-auto sm:max-h-[180px] md:max-h-[200px] lg:max-h-[250px]" style={{ minHeight: "120px" }}>
              {recentDeployments.map((deployment) => (
                <div 
                  key={deployment.id}
                  className="px-4 py-2.5 border-b border-slate-700/[0.125] hover:bg-slate-700/[0.125] transition-colors duration-200"
                  style={{ cursor: 'default' }}
                  onClick={() => handleDeploymentClick(deployment)}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-blue-200/[0.775] text-sm font-light">{deployment.location}</span>
                    <span className="text-slate-400/[0.475] text-xs">{deployment.days} days sim-time</span>
                  </div>
                  <div className="flex gap-4 text-xs">
                    <span className="text-red-300/[0.525]">
                      <span className="font-medium">{deployment.casualties}</span> casualties
                    </span>
                    <span className="text-orange-300/[0.525]">
                      <span className="font-medium">{deployment.injuries}</span> injuries
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Empty state for new users */
          <div className="px-4 py-8 flex flex-col items-center justify-center text-center" style={{ minHeight: "264.5px" }}>
            <div className="w-10 h-10 mb-3 rounded-full bg-slate-700/25 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-300/40" strokeWidth={1.5} />
            </div>
            <p className="text-slate-400/70 text-sm mb-2">No deployments yet</p>
            <p className="text-slate-500/60 text-xs max-w-[200px]">
              Your agent deployment history will appear here after you run a simulation
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentDeploymentsPanel;