import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom"
import LandingPage from "./pages/LandingPage/LandingPage"
import SimulationExperience from "./pages/SimulationExperience/SimulationExperience"
import ConfigPage from "./pages/ConfigPage/ConfigPage"
import VisualSequenceA from "./pages/VisualSequenceA/VisualSequenceA"
import "./index.css"
import { useEffect, useState } from "react"
import { LoadingProvider } from "./contexts/LoadingContext"
import { AnimationProvider } from "./contexts/AnimationContext"
import LoadingOverlay from "./components/LoadingOverlay"
import DeploymentLoading from "./components/DeploymentLoading"
import DisclaimerOverlay from "./components/DisclaimerOverlay"
import SimHubButtonLoadingScreen from "./components/SimHubButtonLoadingScreen"
import Sidebar from "./components/Sidebar"; // Import Sidebar
import bgMusicManager from "./utils/bgMusicManager"

// Component to conditionally render UI elements based on route
function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLandingPage = location.pathname === '/';
  const isVisualSequenceA = location.pathname === '/visual-sequence-a';

  // State to track loading overlay visibility at the app level
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(false);
  // State to track deployment loading screen visibility
  const [isDeploying, setIsDeploying] = useState(false);
  // State to track disclaimer visibility
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  // State to track site name visibility
  const [showSiteName, setShowSiteName] = useState(true);
  // State to track SimHub button loading screen
  const [showSimHubLoading, setShowSimHubLoading] = useState(false);

  useEffect(() => {
    console.log('[App] Effect hook - app is ready');
    // Initialize background music manager
    bgMusicManager.init('/Heart_Chakra-minus0.25-slow.02.mp3');
    

    return () => {
      console.log('[App] Cleanup - app unmounting');
      bgMusicManager.cleanup();
    };
  }, []);

  // Show disclaimer only when navigating to config page
  useEffect(() => {
    if (location.pathname === '/config') {
      setShowDisclaimer(true);
      // Hide SimHub loading screen when disclaimer shows
      setShowSimHubLoading(false);
    }
    // Always show site name when not on landing page
    if (location.pathname !== '/') {
      setShowSiteName(true);
    }
  }, [location.pathname]);

  // Handle audio for config page
  useEffect(() => {
    if (location.pathname === '/config' && !showDisclaimer) {
      console.log('[App] Starting background music for config page');
      bgMusicManager.fadeIn(1400);
    } else {
      console.log('[App] Stopping background music');
      bgMusicManager.fadeOut(400);
    }
  }, [location.pathname, showDisclaimer]);

  // Log loading overlay state changes
  useEffect(() => {
    console.log(`[App] Loading overlay state: ${showLoadingOverlay ? 'visible' : 'hidden'}`);
  }, [showLoadingOverlay]);

  // Log deployment loading state changes and handle conflicts with loading overlay
  useEffect(() => {
    console.log(`[App] Deployment loading state: ${isDeploying ? 'visible' : 'hidden'}`);

    // If deployment loading is active, ensure global loading overlay is hidden
    if (isDeploying && showLoadingOverlay) {
      console.log('[App] Deployment loading is active - hiding global loading overlay');
      setShowLoadingOverlay(false);
    }
  }, [isDeploying, showLoadingOverlay]);

  // Handle SimHub loading completion
  const handleSimHubLoadingComplete = () => {
    console.log('[App] SimHub loading complete, navigating to config');
    // Don't hide SimHub loading yet - keep it visible during navigation
    // Navigate to config which will trigger disclaimer
    navigate('/config');
  };

  return (
    <>
      {/* SimHub button loading screen */}
      <SimHubButtonLoadingScreen 
        isVisible={showSimHubLoading} 
        onComplete={handleSimHubLoadingComplete}
      />
      
      {/* Disclaimer overlay */}
      <DisclaimerOverlay 
        isVisible={showDisclaimer} 
        onComplete={() => setShowDisclaimer(false)} 
      />
      
      {/* Global loading overlay that persists across route changes */}
      <LoadingOverlay isVisible={showLoadingOverlay} />
      {/* Deployment loading screen */}
      <DeploymentLoading isVisible={isDeploying} />

      {/* Site name - rendered on all pages */}
      <div
        className="absolute top-6 left-8 flex items-center text-blue-200/70 transition-opacity duration-500 z-[120]"
        style={{ opacity: (showLoadingOverlay || showDisclaimer || showSimHubLoading || !showSiteName || isVisualSequenceA) ? 0 : 1 }} // Hide if global loading overlay, disclaimer is active, SimHub loading, during intro, or on VisualSequenceA page
      >
        <img
          src="/sitelogo-2.svg"
          alt="Simula.earth Logo"
          height="32"
          width="32"
          className="mr-2.5 opacity-[0.42] hover:opacity-40 transition-opacity duration-200"
          style={{ filter: 'invert(90%) sepia(13%) saturate(1000%) hue-rotate(167deg) brightness(103%) contrast(101%)', height: '32px' }}
        />
        <div 
          className="text-2xl font-light text-blue-200/60"
          style={{
            textShadow: `
              0 0 4px rgba(147, 197, 253, 0.25),
              0 0 8px rgba(147, 197, 253, 0.15),
              0 0 12px rgba(147, 197, 253, 0.08)
            `
          }}
        >
          <span className="font-semibold">Simula</span>.earth
        </div>
      </div>

      {/* Sidebar - rendered on non-landing pages, but not on VisualSequenceA */}
      {!isLandingPage && !isVisualSequenceA && <Sidebar />}

      <Routes>
        <Route path="/" element={<LandingPage setGlobalLoading={setShowLoadingOverlay} setShowSiteName={setShowSiteName} setShowSimHubLoading={setShowSimHubLoading} />} />
        <Route path="/simulation" element={<SimulationExperience setGlobalLoading={setShowLoadingOverlay} />} />
        <Route path="/config" element={showDisclaimer ? null : <ConfigPage setGlobalLoading={setShowLoadingOverlay} setIsDeploying={setIsDeploying} />} />
        <Route path="/visual-sequence-a" element={<VisualSequenceA />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

function App() {
  console.log('[App] Initializing App component');

  return (
    <LoadingProvider>
      <AnimationProvider>
        <Router>
          <AppContent />
        </Router>
      </AnimationProvider>
    </LoadingProvider>
  );
}

export default App;
