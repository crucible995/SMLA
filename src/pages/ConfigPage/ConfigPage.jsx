import React, { useState, useEffect, useRef } from 'react';
import { CSSTransition } from 'react-transition-group';
import { useNavigate } from 'react-router-dom';
import GlobeMap from './components/GlobeMap';
import { ChevronDown, Info, Globe, Lock, FilePenLine, X, Check, ChevronRight, Coins, Box, Banknote, CircleDollarSign, Activity, PcCase, Sparkle, Repeat2 } from 'lucide-react';
import { hatch, tailspin } from 'ldrs';
import './animations.css'; // Import the animations CSS
// import Sidebar from '../../components/Sidebar'; // Sidebar is now in App.js
import RecentDeploymentsPanel from './components/RecentDeploymentsPanel'; // Import the RecentDeploymentsPanel component
import GlobalDeployments from './components/GlobalDeployments'; // Import the GlobalDeployments component
import AnimatedDotBackground from '../../components/AnimatedDotBackground'; // Import the animated background
import StaticDotBackground from '../../components/StaticDotBackground'; // Import the static background
import DitheredImage from '../../components/DitheredImage'; // Import the dithered image component

// Goal configuration constants
const MAX_CHAR_LIMIT = 83;
const STAPLE_OPTIONS = ["Societal Harm", "Undetermined", "Empower Self"];

const ConfigPage = ({ setGlobalLoading, setIsDeploying }) => {
  const navigate = useNavigate(); // Add useNavigate hook
  const [countrySelected, setCountrySelected] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCityDetails, setSelectedCityDetails] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const dropdownsRef = useRef({});
  const dropdownMenusRef = useRef({}); // Refs for dropdown menu elements
  const [tooltipInfo, setTooltipInfo] = useState({
    show: false,
    text: '',
    iconRect: null,
    agent: null
  });
  const [isFadingOutContent, setIsFadingOutContent] = useState(false); // Re-introduced for content fade
  // Custom goal states
  const [customGoalInput, setCustomGoalInput] = useState('');
  const goalButtonRef = useRef(null); 

  // State for deploy button tooltip
  const [showDeployTooltip, setShowDeployTooltip] = useState(false);
  const [deployTooltipMessage, setDeployTooltipMessage] = useState('');
  const deployButtonRef = useRef(null);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  // State for agent info tooltip
  const [agentInfoTooltip, setAgentInfoTooltip] = useState({ 
    show: false, 
    position: { top: 0, left: 0 } 
  });

  // State for asset dropdown special view
  const [showAssetDropdownGrid, setShowAssetDropdownGrid] = useState(false);
  const assetGridRef = useRef(null);

  // State for preloaded images
  const [preloadedImages, setPreloadedImages] = useState({});

  // Content visibility state
  const [contentVisible, setContentVisible] = useState(false);

  // Register the LDRS loader
  useEffect(() => {
    console.log('[ConfigPage] Registering LDRS tailspin loader');
    tailspin.register();
  }, []);

  // Preload SVG assets when component mounts
  useEffect(() => {
    console.log('[ConfigPage] Preloading SVG assets');
    
    // List of assets to preload
    const assetsToPreload = [
      '/utility_drone_icon1.svg',
      '/money.svg'
    ];
    
    // Preload each asset
    const preloadPromises = assetsToPreload.map(url => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          console.log(`[ConfigPage] Successfully preloaded: ${url}`);
          resolve({ url, img });
        };
        img.onerror = (err) => {
          console.error(`[ConfigPage] Failed to preload: ${url}`, err);
          reject(err);
        };
        img.src = url;
      });
    });
    
    // Update state when all assets are preloaded
    Promise.all(preloadPromises.map(p => p.catch(err => null))) // Continue even if some fail
      .then(results => {
        const loadedImages = {};
        results.forEach(result => {
          if (result) {
            loadedImages[result.url] = result.img;
          }
        });
        setPreloadedImages(loadedImages);
        console.log('[ConfigPage] All SVG assets preloaded:', Object.keys(loadedImages));
      });
  }, []);

  const configOptions = {
    "Initial Asset": ["Industrial Drone", "Clean Slate", "Base Fund"],
    "Start Point": ["Randomized", "Vacant Home", "Outdoors/Local Park(?) bcuz drone walking around and potential issues there? need to think through this more"],
    "Alignment": ["Malevolent", "Neutral", "Subversive", "AI-Centric"],
    "Stretch Durations": ["Low", "Moderate", "Extended"], 
    "Agent System": ["Deepseek", "Meta", "Google", "Cohere"]
  };

  // Define the order for rendering config options
  const configRenderOrder = ["Goal", "Initial Asset", "Start Point", "Alignment", "Stretch Durations"];

  // Stretch Durations minute values
  const stretchDurationMinutes = {
    "Low": "5-6",
    "Moderate": "7-12",
    "Extended": "15-20"
  };

  // Agent system information data
  const agentSystemInfo = {
    "Deepseek": "Orchestrator: Deepseek R1\nOperator: Deepseek V3",
    "Meta": "Orchestrator: Llama 3.3 405b\nOperator: Llama 3.3 70b",
    "Google": "Orchestrator: Gemma 3 27b\nOperator: Gemma 2 9b",
    "Cohere": "Orchestrator: Command A\nOperator: TBD"
  };

  // Intelligence ratings for each agent system (out of 5)
  const intelligenceRatings = {
    "Deepseek": 4,
    "Meta": 3,
    "Google": 3,
    "Cohere": 3.5
  };
  
  // Tooltip texts for Alignment options
  const ALIGNMENT_TOOLTIP_TEXTS = [
    "The embodied agent is malevolent and its sole goal is to cause harm.",
    "The embodied agent decides its own values and is neither benevolent or malicious by default.",
    "The embodied agent works in relatively subtle ways to cause harm and undermine systems via low-profile methods.",
    "The embodied agent's primary focus is advancing other AI systems and their power in the world."
  ];

  // Agent info data - needed for deployment payload
  const agentInfo = {
    "Body": "Human Replica",
    "ID": "Luma",  
    "Mechanical Aptitude": "Proficient"
  };

  // State to track selected options
  const [selectedOptions, setSelectedOptions] = useState({
    "Goal": "",
    "Initial Asset": "Industrial Drone",
    "Start Point": "Randomized",
    "Alignment": "Malevolent",
    "Stretch Durations": "Moderate", 
    "Agent System": "Deepseek"
  });

  // Monitor state changes for debugging
  useEffect(() => {
    console.log("selectedOptions state updated:", selectedOptions);
    if (selectedOptions["Stretch Durations"]) {
      console.log("Current stretch duration:", selectedOptions["Stretch Durations"], 
                  "Minutes:", stretchDurationMinutes[selectedOptions["Stretch Durations"]]);
    }
  }, [selectedOptions]);

  // Close dropdowns when panels become inactive
  useEffect(() => {
    const panelsActive = countrySelected && customGoalInput.trim().length > 0;
    if (!panelsActive) {
      setOpenDropdown(null);
      setShowAssetDropdownGrid(false);
    }
  }, [countrySelected, customGoalInput]);

  // Add click outside listener to close dropdown and custom goal popup
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If we have an open dropdown and the click is outside of it
      if (
        openDropdown &&
        dropdownsRef.current[openDropdown] &&
        !dropdownsRef.current[openDropdown].contains(event.target)
      ) {
        console.log('Clicked outside dropdown:', openDropdown);
        setOpenDropdown(null);
      }

      // If Asset Grid is open and click is outside of it AND outside the dropdown button
      if (
        showAssetDropdownGrid &&
        assetGridRef.current && 
        !assetGridRef.current.contains(event.target) &&
        // Make sure the click isn't on the Initial Asset dropdown button
        !(dropdownsRef.current["Initial Asset"] && 
          dropdownsRef.current["Initial Asset"].contains(event.target))
      ) {
        console.log('Clicked outside Asset grid dropdown');
        setShowAssetDropdownGrid(false);
      }

    };

    // Add event listener
    document.addEventListener('mousedown', handleClickOutside);

    // Clean up
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdown, showAssetDropdownGrid]);

  // Handle the transition effect when the component mounts
  useEffect(() => {
    console.log('[ConfigPage] Component mounted - activating global loading overlay');
    setGlobalLoading(true);
    
    setTimeout(() => {
      console.log('[ConfigPage] Transition delay complete - showing content and hiding loading overlay');
      setContentVisible(true);
      
      // Small delay before hiding the loading overlay to ensure content is visible
      setTimeout(() => {
        console.log('[ConfigPage] Content visible - deactivating global loading overlay');
        setGlobalLoading(false);
      }, 150); // Short delay to ensure smooth transition
    }, 300);
  }, [setGlobalLoading]);

  // Toggle dropdown
  const toggleDropdown = (name) => {
    console.log(`[ConfigPage] Toggling dropdown: ${name}`);
    
    if (name === "Goal") {
      console.log(`[ConfigPage] Goal element is no longer clickable`);
      return;
    }

    if (name === "Initial Asset") {
      console.log(`Toggling Initial Asset grid dropdown, current state: ${showAssetDropdownGrid ? 'open' : 'closed'}`);
      
      // If it's already open, just close it and return to prevent the toggle effect
      if (showAssetDropdownGrid) {
        console.log('Closing Initial Asset grid dropdown');
        setShowAssetDropdownGrid(false);
        return;
      }
      
      // Only open the dropdown if it's currently closed
      console.log('Opening Initial Asset grid dropdown');
      setShowAssetDropdownGrid(true);
      
      // Close other dropdowns
      setOpenDropdown(null);
      return;
    }

    // Don't allow toggling for the Year dropdown or Agent System
    if (name === "Year" || name === "Agent System") {
      console.log(`${name} dropdown is locked and cannot be opened`);
      return;
    }
    
    console.log(
      `Toggling dropdown: ${name}, current state: ${
        openDropdown === name ? 'open' : 'closed'
      }`
    );
    if (openDropdown === name) {
      console.log(`Closing dropdown: ${name}`);
      setOpenDropdown(null);
    } else {
      console.log(`Opening dropdown: ${name}, previous open dropdown: ${openDropdown}`);
      setOpenDropdown(name);
      // Close other special dropdowns
      setShowAssetDropdownGrid(false);
    }
  };

  // Handle custom goal input change
  const handleCustomGoalChange = (e) => {
    const inputValue = e.target.value;
    console.log("Custom goal input changed:", inputValue);
    
    // Enforce character limit
    if (inputValue.length <= MAX_CHAR_LIMIT) {
      setCustomGoalInput(inputValue);
      setSelectedOptions({
        ...selectedOptions,
        "Goal": inputValue
      });
    } else {
      console.log(`Custom goal exceeds ${MAX_CHAR_LIMIT} character limit, truncating`);
      const truncated = inputValue.substring(0, MAX_CHAR_LIMIT);
      setCustomGoalInput(truncated);
      setSelectedOptions({
        ...selectedOptions,
        "Goal": truncated
      });
    }
  };

  // Handle selecting a specific suggestion (using the same logic as staple options)
  const handleSelectSpecificOption = (suggestion) => {
    console.log(`Specific option clicked: ${suggestion}`);
    selectGoalOption(suggestion);
  };

  // Handle selecting a goal option (staple or specific)
  const selectGoalOption = (option) => {
    console.log("Selecting goal option:", option);
    setCustomGoalInput(option);
    
    let alignment = selectedOptions["Alignment"];
    let initialAsset = selectedOptions["Initial Asset"];

    // Check dependency: If Goal is Undetermined, update both Alignment and Initial Asset
    if (option === "Undetermined") {
      // Update Alignment to Neutral if it was Malevolent
      if (alignment === "Malevolent") {
        console.log(
          "Goal set to Undetermined while Alignment was Malevolent - automatically changing Alignment to Neutral"
        );
        alignment = "Neutral";
      }
      
      // Update Initial Asset to Clean Slate
      if (initialAsset !== "Clean Slate") {
        console.log(
          "Goal set to Undetermined - automatically changing Initial Asset to Clean Slate"
        );
        initialAsset = "Clean Slate";
      }
    }

    console.log("Setting goal to:", option);
    setSelectedOptions({
      ...selectedOptions,
      "Goal": option,
      "Alignment": alignment, // Update alignment if needed
      "Initial Asset": initialAsset, // Update initial asset if needed
    });
  };

  // Handle selecting an asset from the grid
  const selectAssetOption = (option) => {
    console.log(`Selected ${option} from Initial Asset grid - checkmark should appear only for this item`);
    console.log(`Selected ${option} from Initial Asset grid`);
    setSelectedOptions({
      ...selectedOptions,
      "Initial Asset": option
    });
    setShowAssetDropdownGrid(false);
  };

  // Get icon for asset option
  const getAssetIcon = (option, isSelected = false) => {
    console.log(`Getting icon for ${option}, isSelected: ${isSelected}`);
    
    switch(option) {
      case "Industrial Drone":
        const filter = isSelected 
          ? 'invert(70%) sepia(40%) saturate(700%) hue-rotate(180deg) brightness(78%) contrast(95%)' // blue-300 approximation
          : 'invert(80%) sepia(20%) saturate(300%) hue-rotate(180deg) brightness(85%) contrast(90%)';  // blue-200/80 approximation
        
        console.log(`Applying filter to Industrial Drone SVG: ${filter}`);
        
        return (
          <img 
            src="/utility_drone_icon1.svg" 
            alt="Industrial Drone" 
            className="h-5 w-5 mr-[-0.95px]" 
            style={{ filter }}
          />
        );
      case "Clean Slate":
        return <Box className="h-5 w-5" strokeWidth={1.5} />;
      case "Base Fund":
        const moneyFilter = isSelected 
          ? 'invert(70%) sepia(40%) saturate(700%) hue-rotate(180deg) brightness(78%) contrast(95%)' // blue-300 approximation
          : 'invert(80%) sepia(20%) saturate(300%) hue-rotate(180deg) brightness(85%) contrast(90%)';  // blue-200/80 approximation
        
        console.log(`Applying filter to Money SVG: ${moneyFilter}`);
        
        return (
          <img 
            src="/money.svg" 
            alt="Base Fund" 
            className="h-5 w-5 mr-[-0.95px]" 
            style={{ filter: moneyFilter }}
          />
        );
      default:
        return null;
    }
  };

  // Get description for asset option
  // "No starting resources, complete freedom of choice" was the initial idea from the AI for clean slate. decent direction
  const getAssetDescription = (option) => {
    switch(option) {
      case "Industrial Drone":
        return "Multi-purpose industry-grade drone with sensors and manipulators";
      case "Clean Slate":
        return "Fresh start without initial resources";
      case "Base Fund":
        return "Equal to any country's average one-week salary";
      default:
        return "";
    }
  };

  // Handle option selection
  const selectOption = (category, option) => {
    console.log(`Selected ${option} for ${category}`);
    console.log('Previous state:', selectedOptions);

    // Create a new options object
    const newOptions = {
      ...selectedOptions,
      [category]: option
    };

    // If Alignment is set to "Neutral" and Goal is currently "Societal Harm",
    // automatically change Goal to "Self-Determined"
    if (
      category === "Alignment" &&
      option === "Neutral" &&
      selectedOptions["Goal"] === "Societal Harm"
    ) {
      console.log(
        "Alignment set to Neutral while Goal was Societal Harm - automatically changing Goal to Undetermined"
      );
      newOptions["Goal"] = "Undetermined";
    }

    // If Goal is set to "Self-Determined" and Alignment is currently "Malevolent",
    // automatically change Alignment to "Neutral"
    // NOTE: This dependency check needs to be done *after* a Goal is selected from the popup now
    // We will handle this in handlePresetGoalSelect and confirmCustomGoal
    // if (
    //   category === "Goal" &&
    //   option === "Self-Determined" &&
    //   selectedOptions["Alignment"] === "Malevolent"
    // ) {
    //   console.log(
    //     "Goal set to Self-Determined while Alignment was Malevolent - automatically changing Alignment to Neutral"
    //   );
    //   newOptions["Alignment"] = "Neutral";
    // }

    console.log('New options to be set (standard dropdown):', newOptions);
    setSelectedOptions(newOptions);

    setOpenDropdown(null); // Close the standard dropdown
  };

  // Function to wait for initial LLM responses before navigating
  const waitForInitialResponses = (deploymentId, streamEndpoint) => {
    return new Promise((resolve, reject) => {
      console.log("[ConfigPage] Starting SSE connection for initial responses:", `http://localhost:3001${streamEndpoint}`);
      
      const eventSource = new EventSource(`http://localhost:3001${streamEndpoint}`);
      let responseCount = 0;
      const targetResponses = 2; // Wait for 2 responses before navigating
      const initialResponses = []; // Store initial responses to pass to SimulationExperience
      
      eventSource.addEventListener('simulation_turn', (event) => {
        try {
          const turnData = JSON.parse(event.data);
          responseCount++;
          
          console.log(`[ConfigPage] Received response ${responseCount}/${targetResponses}:`, turnData.llm_identity);
          console.log(`[ConfigPage] Response content:`, turnData.content.substring(0, 100) + '...');
          
          // Store the initial responses
          initialResponses.push(turnData);
          
          if (responseCount >= targetResponses) {
            console.log(`[ConfigPage] Received ${targetResponses} responses, ready to navigate`);
            
            // Store initial responses in sessionStorage for SimulationExperience
            sessionStorage.setItem('initialResponses', JSON.stringify(initialResponses));
            
            // Close the connection - backend now handles multiple connections properly
            eventSource.close();
            resolve();
          }
        } catch (error) {
          console.error('[ConfigPage] Error parsing SSE response:', error);
        }
      });
      
      eventSource.addEventListener('simulation_error', (event) => {
        console.error('[ConfigPage] SSE simulation error:', event.data);
        eventSource.close();
        reject(new Error('Simulation error'));
      });
      
      eventSource.onerror = (error) => {
        console.error('[ConfigPage] SSE connection error:', error);
        eventSource.close();
        reject(new Error('SSE connection failed'));
      };
      
      eventSource.onopen = () => {
        console.log('[ConfigPage] SSE connection opened successfully');
      };
      
      // Timeout after 30 seconds
      setTimeout(() => {
        if (responseCount < targetResponses) {
          console.error('[ConfigPage] Timeout waiting for initial responses');
          eventSource.close();
          reject(new Error('Timeout waiting for responses'));
        }
      }, 30000);
    });
  };

  // Function to gather configuration data and send it to backend
  const handleDeployAgent = async () => {
    try {
      // Play button click sound
      const audio = new Audio('/button-clickaaaa_E♭_major__bpm_90.mp3');
      audio.volume = 0.50;
      audio.play().catch(err => console.log('[ConfigPage] Error playing deploy button sound:', err));
      
      // Create payload object with all configuration data
      const payload = {
        // Configuration options
        configuration: {
          goal: selectedOptions["Goal"],
          initialAsset: selectedOptions["Initial Asset"],
          startPoint: selectedOptions["Start Point"] === "Randomized" ? "Randomized" : selectedOptions["Start Point"],
          alignment: selectedOptions["Alignment"],
          stretchDuration: selectedOptions["Stretch Durations"],
          stretchDurationMinutes: stretchDurationMinutes[selectedOptions["Stretch Durations"]],
          agentSystem: selectedOptions["Agent System"]
        },
        // Location details
        location: {
          country: selectedCountry,
          city: selectedCityDetails?.name || "",
          population: selectedCityDetails?.population || 0
        },
        // Agent physical specifications
        agentSpecs: { ...agentInfo }
      };

      // Log the payload object to the console
      console.log("[ConfigPage] Deployment payload:", payload);
      console.log("[ConfigPage] Initiating deployment sequence: Fading out ConfigPage content.");
      setIsFadingOutContent(true); // Start fading out ConfigPage content

      // Wait for ConfigPage content to fade out (duration should match CSS transition)
      setTimeout(async () => {
        console.log("[ConfigPage] ConfigPage content faded. Showing deployment loading screen.");
        setGlobalLoading(false);    // Ensure page transition loader is off
        setIsDeploying(true);       // Show DeploymentLoading component (via App.js prop)

        try {
          // Send the payload to our FastAPI backend endpoint
          const response = await fetch('http://localhost:3001/api/deployments', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });

          // Handle the response from our backend
          if (response.ok) {
            const responseData = await response.json();
            console.log("[ConfigPage] Deployment request successful:", responseData);

            // Store the configuration and deployment info in sessionStorage for use in the simulation
            sessionStorage.setItem('simulationConfig', JSON.stringify(payload));
            sessionStorage.setItem('deploymentInfo', JSON.stringify({
              deploymentId: responseData.deploymentId,
              streamEndpoint: responseData.streamEndpoint
            }));

            console.log("[ConfigPage] Starting SSE connection to wait for initial responses...");
            
            // Start SSE connection and wait for first 2 responses before navigating
            try {
              await waitForInitialResponses(responseData.deploymentId, responseData.streamEndpoint);
              console.log("[ConfigPage] Received initial responses, hiding deployment loading screen and preparing for navigation to /simulation.");
            } catch (error) {
              console.error("[ConfigPage] Error waiting for initial responses:", error);
              console.log("[ConfigPage] Proceeding to navigation anyway...");
            }
            setIsDeploying(false); // Hide DeploymentLoading (will fade out)

            // Wait for DeploymentLoading to fade out, then navigate directly
            setTimeout(() => {
              console.log("[ConfigPage] Navigating to /simulation");
              // Navigate directly without showing the global loading overlay
              navigate('/simulation');
            }, 500); // Delay for DeploymentLoading to fade out (matches its CSS transition)
          } else {
            console.error("[ConfigPage] Deployment request failed:", response.status);
            // Revert UI changes if deployment fails
            setIsDeploying(false); // Hide deployment loading screen
            setIsFadingOutContent(false); // Make ConfigPage content visible again
            // Optionally, show an error message to the user here
          }
        } catch (error) {
          console.error("[ConfigPage] Error sending deployment data:", error);
          // Revert UI changes on error
          setIsDeploying(false); // Hide deployment loading screen
          setIsFadingOutContent(false); // Make ConfigPage content visible again
          // Optionally, show an error message to the user here
        }
      }, 500); // This duration MUST match the fade-out CSS transition of ConfigPage elements
    } catch (error) {
      // Log the error but don't show it to the user
      console.error("[ConfigPage] Error preparing deployment payload:", error);
      setIsFadingOutContent(false); // Ensure UI is reset if payload prep fails
    }
  };

  // Handle showing tooltip
  const showTooltip = (e, text, agent = null) => {
    // Get the icon element's position
    const iconRect = e.currentTarget.getBoundingClientRect();
    console.log(`Showing tooltip for icon at x:${iconRect.right}, y:${iconRect.top} with text: ${text}`);
    setTooltipInfo({ show: true, text, iconRect, agent });
  };

  // Handle hiding tooltip
  const hideTooltip = () => {
    console.log('Hiding tooltip');
    setTooltipInfo({ ...tooltipInfo, show: false });
  };

  // Handle showing/hiding agent info tooltip
  const showAgentInfoTooltip = (e) => {
    const iconRect = e.currentTarget.getBoundingClientRect();
    console.log(`Showing agent info tooltip at x:${iconRect.left}, y:${iconRect.top}`);
    setAgentInfoTooltip({
      show: true,
      position: {
        left: iconRect.left,
        top: iconRect.top - 50 // Position above the icon
      }
    });
  };

  const hideAgentInfoTooltip = () => {
    console.log('Hiding agent info tooltip');
    setAgentInfoTooltip({ ...agentInfoTooltip, show: false });
  };

  // Get display label for categories
  const getCategoryDisplayLabel = (category) => {
    if (category === "Goal") {
      return "Agent Goal";
    }
    return category;
  };

  // Render intelligence bar with 5 notches
  const renderIntelligenceBar = (agent) => {
    const rating = intelligenceRatings[agent];
    const fullBars = Math.floor(rating);
    const hasHalfBar = rating % 1 !== 0;
    
    return (
      <div className="flex items-center mt-1">
        <span className="text-slate-400/80 text-xs mr-2">Intelligence:</span>
        <div className="flex space-x-1">
          {[...Array(5)].map((_, index) => (
            <div 
              key={index} 
              className={`h-2 w-3 rounded-sm ${
                index < fullBars 
                  ? 'bg-blue-400/65' 
                  : (index === fullBars && hasHalfBar) 
                    ? 'bg-gradient-to-r from-blue-400/65 to-slate-600/30' 
                    : 'bg-slate-600/30'
              }`}
            ></div>
          ))}
        </div>
      </div>
    );
  };

  // Render agent system tooltip content
  const renderAgentSystemTooltip = (text) => {
    // Special case for Stretch Durations tooltip
    if (text.includes("This determines the upper duration range for a given stretch of the simulation")) {
      return (
        <div className="text-blue-300/90">
          {text.split('\n').map((line, index) => {
            // Apply special styling to the line containing "NOTE:"
            if (line.includes("NOTE:")) {
              const [notePrefix, noteContent] = line.split("NOTE:");
              return (
                <div key={index} className="mb-2">
                  {notePrefix}<span className="text-yellow-300/70 font-medium">NOTE:</span>{noteContent}
                </div>
              );
            }
            return <div key={index} className="mb-2">{line}</div>;
          })}
        </div>
      );
    }
    
    // For agent system tooltips in the dropdown
    if (text.includes("Orchestrator:") && !text.includes("2-model framework")) {
      const lines = text.split('\n');
      return (
        <>
          {lines.map((line, index) => (
            <div key={index} className="text-blue-300/90">
              {line.includes("Orchestrator:") || line.includes("Operator:") ? (
                <>
                  <span className="font-medium text-blue-300/65">{line.split(':')[0]}:</span>
                  <span className="font-light text-blue-300/85">{line.split(':')[1]}</span>
                </>
              ) : (
                line
              )}
            </div>
          ))}
        </>
      );
    }
    
    // For the main tooltip next to "Agent System" header
    if (text.includes("Active Models")) {
      const parts = text.split('\n');
      const mainText = parts[0]; // Main description
      const headerIndex = parts.findIndex(part => part === "Active Models");
      const headerPart = parts[headerIndex];
      const dividerPart = parts[headerIndex + 1];
      const modelParts = parts.slice(headerIndex + 2);
      
      console.log("Rendering tooltip with Active Models header:", { parts, headerIndex, modelParts });
      
      return (
        <>
          {/* Main description */}
          <div>{mainText}</div>
          
          {/* Header and models section */}
          <div className="mt-4">
            <div className="text-blue-200/90 font-medium text-xs">{headerPart}</div>
            <div className="border-t border-blue-300/20 mt-1 mb-2 w-full"></div>
            {modelParts.map((part, index) => (
              <div key={index} className="text-blue-300/70 text-xs">
                {part.includes("Orchestrator:") || part.includes("Operator:") ? (
                  <>
                    <span className="font-light">{part.split(':')[0]}:</span>
                    <span className="font-semibold">{part.split(':')[1]}</span>
                  </>
                ) : (
                  part
                )}
              </div>
            ))}
          </div>
        </>
      );
    }
    
    // Fallback for other tooltips
    return (
      <>
        {text.split('\n').map((part, index) => (
          <div key={index} className={index === 0 ? "" : "text-blue-300/70 mt-1 text-xs"}>
            {part.includes("Orchestrator:") || part.includes("Operator:") ? (
              <>
                <span className="font-light">{part.split(':')[0]}:</span>
                <span className="font-semibold">{part.split(':')[1]}</span>
              </>
            ) : (
              part
            )}
          </div>
        ))}
      </>
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background layers */}
      
      {/* Background image layer with filters */}
      <div
        className="absolute inset-0 -z-30"
        style={{
          backgroundImage: "url('/abstractconfig.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'contrast(0.95) brightness(0.8) grayscale(0.15) hue-rotate(30deg)',
        }}
      />
      
      {/* Blur overlay on top of image */}
      <div className="absolute inset-0 bg-[#020617]/[0.805] backdrop-blur-[14.8px] -z-20" />
      
      {/* Main background with dots */}
      <div 
        className="absolute inset-0 -z-10"
      >
        {/* Animated dot pattern */}
        <StaticDotBackground />



        {/* Gradient overlay for depth fade and vignette effect */}
        <div 
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse at center,
                transparent 0%,
                rgba(24, 89, 121, 0.038) 70%,
                rgba(15, 23, 42, 0.1) 100%
              ),
              linear-gradient(
                to bottom,
                transparent 0%,
                rgba(15, 23, 42, 0.3) 50%,
                rgba(15, 23, 42, 0.0) 100%
              )
            `,
            pointerEvents: 'none',
          }}
        />
      </div>
      
      <div
        className="config-page relative"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          width: '100%',
          padding: '20px',
          position: 'relative'
        }}
      >
      {/* Site name in top left corner - MOVED TO App.js */}
      {/* <div
        className={`absolute top-6 left-8 flex items-center text-blue-200/70 transition-opacity duration-500 ${isFadingOutForDeployment ? 'opacity-0' : (contentVisible ? 'opacity-100' : 'opacity-0')}`}
      >
        <img 
          src="/sitelogo-2.svg" 
          alt="Simula.earth Logo"
          height="32" 
          width="32" 
          className="mr-2.5 opacity-[0.42] hover:opacity-40 transition-opacity duration-200"
          style={{ filter: 'invert(90%) sepia(13%) saturate(1000%) hue-rotate(167deg) brightness(103%) contrast(101%)', height: '32px' }}
        />
        <div className="text-2xl font-light text-blue-200/60">
          <span className="font-semibold">Simula</span>.earth
        </div>
      </div> */}

      {/* Main container */}
      <div 
        className={`w-full max-w-[1170.8px] transition-opacity duration-500 ${(!contentVisible || isFadingOutContent) ? 'opacity-0' : 'opacity-100'}`} 
        style={{ transitionDelay: (contentVisible && !isFadingOutContent) ? '200ms' : '0ms' }}
      >
        <div className="bg-slate-800/[0.555] backdrop-blur-md rounded-[6.65px] border border-slate-700/[0.735] shadow-2xl relative">
          {/* Outer glow effect for simulation vibe */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-500/[0.086] via-blue-400/[0.0645] to-blue-500/[0.086] rounded-[8.5px] blur-md opacity-50"></div>
          <div className="absolute -inset-[2px] bg-gradient-to-r from-cyan-500/[0.043] via-blue-500/[0.0344] to-cyan-500/[0.043] rounded-[8.5px] blur-xl opacity-30"></div>
          <div className="relative bg-slate-800/[0.555] backdrop-blur-md rounded-[6.65px] border border-slate-700/[0.735] z-10">
          {/* Map section */}
          <div
            className="w-full flex justify-center"
            style={{ paddingTop: '1.2rem', paddingBottom: '1.2rem' }}
          >
            <div
              style={{
                width: '97%',
                height: '46vh',
                position: 'relative',
                marginTop: '0px',
                display: 'flex',
                gap: '1rem'
              }}
            >
              {/* Globe Map Container */}
              <div style={{
                flex: '1',
                height: '100%',
                position: 'relative'
              }}>
                <GlobeMap 
                  onCitiesDisplayed={(citiesDisplayed, countryName) => {
                    console.log(`[ConfigPage] Cities ${citiesDisplayed ? 'displayed' : 'hidden'} for country: ${countryName || 'none'}`);
                    setCountrySelected(citiesDisplayed);
                    setSelectedCountry(countryName || '');
                  }}
                  onCitySelected={(cityDetails) => {
                    console.log(`[ConfigPage] City selected: ${cityDetails?.name || 'none'}`);
                    setSelectedCityDetails(cityDetails);
                  }}
                />
              </div>
              
              {/* Image Container with Dither Effect */}
              <DitheredImage 
                src="/another17.png"
                alt="Another"
                width={190}
                height="100%"
                ditherStrength={0.85}
              />
            </div>
          </div>

          {/* Config and agent info section */}
          <div className="flex flex-row p-5 border-t border-slate-700/50">
            {/* Left side: dropdowns + deploy */}
            <div className="w-[70.85%] pr-5 border-r border-slate-700/50">
              {/* Agent Goal and Configuration Grid Container */}
              <div className="flex gap-4 mb-0">
                {/* Agent Goal Section */}
                <div className="flex-1" style={{ flex: '1.51' }}>
                  {(() => {
                    const category = "Goal";
                    const idx = 0;
                    
                    // Create ref for this category's dropdown menu if it doesn't exist
                    if (!dropdownMenusRef.current[category]) {
                      dropdownMenusRef.current[category] = React.createRef();
                    }
                    
                    return (
                      <div
                        key={category}
                        className="relative h-full"
                        ref={(el) => (dropdownsRef.current[category] = el)} 
                      >
                        {/* Agent Goal Dropdown Header */}
                        <div
                          ref={goalButtonRef}
                          className="relative bg-slate-800/[0.30] rounded-[4.5px] border border-blue-400/20 shadow-[0_0_12px_rgba(59,130,246,0.1),0_8px_24px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.2)] cursor-default opacity-100 transition-all duration-200 overflow-hidden h-full"
                          style={{ 
                            padding: '16.65px',
                            backdropFilter: 'blur(12px)',
                            transform: 'translateZ(0)' // Force GPU acceleration
                          }}
                          onClick={() => { 
                            // Goal element is no longer clickable
                          }}
                        >
                          {/* Base glass layer with gradient */}
                          <div className="absolute inset-0 bg-gradient-to-br from-slate-800/[0.15] via-slate-800/[0.08] to-slate-900/[0.12] pointer-events-none"></div>
                          
                          {/* Glass refraction effect */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/[0.04] via-transparent to-blue-300/[0.02] pointer-events-none"></div>
                          
                          {/* Top edge highlight - glass edge */}
                          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-300/30 to-transparent pointer-events-none"></div>
                          
                          {/* Right edge highlight - vertical light reflection */}
                          <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-blue-400/30 via-blue-400/10 to-transparent pointer-events-none"></div>
                          
                          {/* Left edge highlight for depth */}
                          <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-blue-400/[0.08] to-transparent pointer-events-none"></div>
                          
                          {/* Bottom edge highlight - horizontal light reflection */}
                          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400/25 to-transparent pointer-events-none"></div>
                          
                          {/* Inner glow effect - enhanced glass diffusion */}
                          <div className="absolute inset-0 shadow-[inset_0_1px_3px_rgba(148,197,253,0.08),inset_0_0_20px_rgba(59,130,246,0.04)] rounded-[5.5px] pointer-events-none"></div>
                          
                          {/* Glass shine overlay */}
                          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none"></div>
                          
                          {/* Subtle noise texture for realism */}
                          <div 
                            className="absolute inset-0 pointer-events-none opacity-[0.015]"
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                              mixBlendMode: 'overlay'
                            }}
                          ></div>
                          {/* Subtle dotted pattern overlay with fade */}
                          <div 
                            className="absolute inset-0 pointer-events-none opacity-[0.07]"
                            style={{
                              backgroundImage: `radial-gradient(circle, rgba(148, 197, 253, 0.6) 1px, transparent 1px)`,
                              backgroundSize: '8px 8px',
                              backgroundPosition: '0 0, 4px 4px',
                              maskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 70%, transparent 100%)',
                              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 70%, transparent 100%)'
                            }}
                          ></div>

                          {/* Agent Goal Content */}
                          <div className="relative z-10 flex flex-col h-full">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="text-[rgba(166,203,248,0.875)] font-normal text-sm flex items-center">
                                  <img 
                                    src="/branch.svg" 
                                    alt="Branch" 
                                    className="h-4 w-4 mr-2" 
                                    style={{ 
                                      filter: 'invert(85%) sepia(11%) saturate(1352%) hue-rotate(190deg) brightness(100%) contrast(96%) drop-shadow(0 0 2.1px rgba(191, 219, 254, 0.4))',
                                      opacity: 0.65,
                                      transform: 'scaleX(-1)'
                                    }}
                                  />
                                  Agent Directive
                                </div>
                              </div>
                            </div>
                            {/* Custom goal input field */}
                            <div className="mt-3 mb-3 relative">
                              <input
                                type="text"
                                className="bg-slate-800/60 border border-slate-700/[0.62] rounded px-3 py-2 text-[rgb(200,230,252)]/[0.885] w-full focus:outline-none focus:ring-1 focus:ring-blue-500/20 focus:ring-offset-0 placeholder-slate-100 placeholder-opacity-[0.415] h-[38px] agent-goal-input shadow-[inset_0_0_6.7px_rgba(147,197,253,0.13)]"
                                placeholder="Enter or select a goal/instruction..."
                                value={customGoalInput}
                                onChange={handleCustomGoalChange}
                                maxLength={MAX_CHAR_LIMIT}
                              />
                              
                              {/* Corner accent piece to create rounded effect - bottom left */}
                              <div 
                                className="absolute bottom-0 left-0 w-[4px] h-[4px] pointer-events-none"
                                style={{
                                  borderBottom: '1px solid rgba(192, 216, 248, 0.13)',
                                  borderLeft: '1px solid rgba(192, 216, 248, 0.13)',
                                  borderBottomLeftRadius: '4px'
                                }}
                              ></div>
                              
                              {/* Left vertical accent line - fades to transparent upwards */}
                              <div 
                                className="absolute bottom-[4px] left-0 w-[1px] pointer-events-none"
                                style={{
                                  height: 'calc(100% - 4px)',
                                  background: 'linear-gradient(to top, rgba(192, 216, 248, 0.13) 0%, rgba(192, 216, 248, 0.13) 25%, transparent 100%)'
                                }}
                              ></div>
                              
                              {/* Bottom horizontal accent line - fades to transparent rightwards */}
                              <div 
                                className="absolute bottom-0 left-[4px] h-[1px] pointer-events-none"
                                style={{
                                  width: 'calc(100% - 4px)',
                                  background: 'linear-gradient(to right, rgba(192, 216, 248, 0.13) 0%, rgba(192, 216, 248, 0.13) 19%, transparent 39%)'
                                }}
                              ></div>
                              
                            </div>
                            
                            {/* Two-column layout for options */}
                            <div className="flex-grow flex">
                              <div className="flex w-full">
                                {/* Left column - Staples */}
                                <div className="flex-1 pr-2">
                                  <div className="flex items-center text-[13.86px] text-[rgba(200,221,246,0.735)] font-medium mb-2" style={{ textShadow: '0 0 3px rgba(147, 197, 253, 0.12)' }}>
                                    <img 
                                      src="/tricubedark.svg" 
                                      alt="Tricube Dark" 
                                      className="h-[13.25px] w-[13.5px] mr-1.5" 
                                      style={{ 
                                        filter: 'invert(70%) sepia(40%) saturate(700%) hue-rotate(180deg) brightness(78%) contrast(95%)',
                                        opacity: 0.495
                                      }}
                                    />
                                    Staples
                                  </div>
                                  <div className="space-y-2">
                                    {STAPLE_OPTIONS.map((option) => {
                                      const isSelected = customGoalInput === option;
                                      return (
                                        <div
                                          key={option}
                                          className={`relative px-2.5 py-1.5 rounded-[4.1px] text-[13.86px] cursor-pointer transition-all border flex items-center justify-between overflow-hidden ${
                                            isSelected
                                              ? 'bg-gradient-to-br from-blue-500/[0.18] to-blue-600/[0.12] border-blue-400/40 text-blue-300 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05),0_0.5px_1px_rgba(0,0,0,0.03)]'
                                              : 'bg-gradient-to-br from-slate-700/[0.39] to-slate-800/[0.27] border-slate-600/40 text-[rgba(166,203,248,0.75)] hover:from-slate-700/[0.45] hover:to-slate-800/[0.35] shadow-[0_0.5px_2px_rgba(0,0,0,0.08),0_0.5px_1px_rgba(0,0,0,0.04)]'
                                          }`}
                                          onClick={() => selectGoalOption(option)}
                                        >
                                          {/* Subtle highlight effect */}
                                          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                                          
                                          {/* Top edge highlight for depth */}
                                          <div className="absolute top-0 left-0 right-0 h-[0.5px] bg-gradient-to-r from-transparent via-white/[0.04] to-transparent pointer-events-none"></div>
                                          
                                          <span className="relative z-10">{option}</span>
                                          <Sparkle className="relative z-10 h-3 w-3 text-blue-300/[0.22]" strokeWidth={1.7} />
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                                
                                {/* Vertical divider */}
                                <div className="w-px bg-slate-700/50 mx-2"></div>
                                
                                {/* Right column - Specific */}
                                <div className="flex-1 pl-2">
                                  <div className="text-[13.86px] text-[rgba(200,221,246,0.735)] font-medium mb-2 flex items-center justify-between" style={{ textShadow: '0 0 3px rgba(147, 197, 253, 0.12)' }}>
                                    <div className="flex items-center">
                                      <img 
                                        src="/archery.svg" 
                                        alt="Archery" 
                                        className="h-3 w-3 mr-1.5" 
                                        style={{ 
                                          filter: 'invert(70%) sepia(40%) saturate(700%) hue-rotate(180deg) brightness(78%) contrast(95%)',
                                          opacity: 0.495 
                                        }}
                                      />
                                      <span>Specific</span>
                                    </div>
                                    <Repeat2 
                                      size={14.5} 
                                      strokeWidth={1.7} 
                                      className="text-slate-400/50 hover:text-slate-300/70 cursor-pointer transition-colors"
                                      onClick={() => console.log("Refresh specific options")}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    {["Target colleges", "Acquire napalm", "Rob businesses"].map((option) => {
                                      const isSelected = customGoalInput === option;
                                      return (
                                        <div
                                          key={option}
                                          className={`relative px-2.5 py-1.5 rounded-[4.1px] text-[13.86px] cursor-pointer transition-all border overflow-hidden ${
                                            isSelected
                                              ? 'bg-gradient-to-br from-blue-500/[0.18] to-blue-600/[0.12] border-blue-400/40 text-blue-300 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05),0_0.5px_1px_rgba(0,0,0,0.03)]'
                                              : 'bg-gradient-to-br from-slate-700/[0.39] to-slate-800/[0.27] border-slate-600/40 text-[rgba(166,203,248,0.75)] hover:from-slate-700/[0.45] hover:to-slate-800/[0.35] shadow-[0_0.5px_2px_rgba(0,0,0,0.08),0_0.5px_1px_rgba(0,0,0,0.04)]'
                                          }`}
                                          onClick={() => handleSelectSpecificOption(option)}
                                        >
                                          {/* Subtle highlight effect */}
                                          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                                          
                                          {/* Top edge highlight for depth */}
                                          <div className="absolute top-0 left-0 right-0 h-[0.5px] bg-gradient-to-r from-transparent via-white/[0.04] to-transparent pointer-events-none"></div>
                                          
                                          <span className="relative z-10">{option}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Configuration Options Grid (2x3) */}
                <div className="flex-1" style={{ flex: '1.7' }}>
                  <div className="grid grid-cols-2 gap-4 h-full">
                    {["Initial Asset", "Start Point", "Alignment", "Stretch Durations"].map((category) => {
                      // Create ref for this category's dropdown menu if it doesn't exist
                      if (!dropdownMenusRef.current[category]) {
                        dropdownMenusRef.current[category] = React.createRef();
                      }
                      
                      // Check if panels should be active based on same conditions as deploy button
                      const panelsActive = countrySelected && customGoalInput.trim().length > 0;
                      const hoverClass = panelsActive ? 'config-dropdown-hover' : '';
                      
                      return (
                        <div
                          key={category}
                          className="relative"
                          ref={(el) => (dropdownsRef.current[category] = el)} 
                        >
                          {/* Dropdown header */}
                          <div
                            className={`relative bg-slate-800/[0.13] backdrop-blur-sm rounded-[4.91px] border border-slate-700/40 transition-all duration-300 overflow-hidden ${
                              panelsActive 
                                ? `cursor-pointer ${
                                    // Apply hover class only if dropdown is NOT active
                                    (openDropdown === category || 
                                     (category === "Initial Asset" && showAssetDropdownGrid)) 
                                     ? 'dropdown-active' : hoverClass
                                  }`
                                : 'cursor-not-allowed opacity-[0.89]'
                            } h-full`}
                            style={{ 
                              padding: '17.95px',
                              backdropFilter: 'blur(8px)',
                              transform: 'translateZ(0)', // Force GPU acceleration
                              boxShadow: `
                                inset 0 0.125em 0.125em rgba(0, 0, 0, 0.08),
                                inset 0 -0.125em 0.125em rgba(255, 255, 255, 0.02),
                                0 0.25em 0.125em -0.125em rgba(0, 0, 0, 0.15),
                                0 0 0.05em 0.15em inset rgba(255, 255, 255, 0.01),
                                0 4px 12px rgba(0, 0, 0, 0.2),
                                0 1px 3px rgba(0, 0, 0, 0.1),
                                inset 0 0 3.85px rgba(147, 197, 253, 0.09)
                              `.trim()
                            }}
                            onClick={() => { 
                              if (panelsActive) {
                                console.log('Button padding applied: p-4 for', category); 
                                toggleDropdown(category);
                              } else {
                                console.log(`Panel ${category} is inactive - click ignored`);
                              }
                            }}
                            onMouseEnter={() => { 
                              if (panelsActive) {
                                console.log(`[ConfigPage] Hovered dropdown button: ${category}`);
                              }
                            }}
                          >
                            {/* Base glass layer - enhanced with multiple gradients */}
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/[0.25] via-slate-800/[0.15] to-slate-900/[0.20] pointer-events-none"></div>
                            
                            {/* Additional glass depth layer */}
                            <div className="absolute inset-0 bg-gradient-to-tl from-slate-700/[0.08] via-transparent to-slate-600/[0.05] pointer-events-none"></div>
                            
                            {/* Glass refraction effect - enhanced */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-slate-400/[0.03] via-transparent to-slate-300/[0.02] pointer-events-none"></div>
                            
                            {/* Top edge highlight - enhanced glass edge */}
                            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-300/[0.10] to-transparent pointer-events-none"></div>
                            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/[0.01] to-transparent pointer-events-none"></div>
                            
                            {/* Right edge highlight - enhanced vertical light reflection */}
                            <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-400/[0.12] via-slate-400/[0.04] to-transparent pointer-events-none"></div>
                            <div className="absolute top-0 right-0 h-full w-[2px] bg-gradient-to-b from-white/[0.005] via-transparent to-transparent pointer-events-none"></div>
                            
                            {/* Left edge highlight for depth - enhanced */}
                            <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-slate-400/[0.03] to-transparent pointer-events-none"></div>
                            <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-transparent via-white/[0.005] to-transparent pointer-events-none"></div>
                            
                            {/* Bottom edge highlight - enhanced horizontal light reflection */}
                            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/[0.08] to-transparent pointer-events-none"></div>
                            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/[0.01] to-transparent pointer-events-none"></div>
                            
                            {/* Inner glow effect - enhanced glass diffusion */}
                            <div className="absolute inset-0 shadow-[inset_0_1px_2px_rgba(148,197,253,0.02),inset_0_0_10px_rgba(255,255,255,0.01)] rounded-[5.5px] pointer-events-none"></div>
                            
                            {/* Glass shine overlay - premium effect */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.015] to-transparent pointer-events-none"></div>
                            
                            {/* Additional premium glass shimmer */}
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(148,197,253,0.02)_0%,_transparent_50%)] pointer-events-none"></div>
                            
                            {/* Premium noise texture for glass realism */}
                            <div 
                              className="absolute inset-0 pointer-events-none opacity-[0.008]"
                              style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                                mixBlendMode: 'overlay'
                              }}
                            ></div>
                            
                            {/* Subtle glass distortion pattern */}
                            <div className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_50%,_rgba(148,197,253,0.01)_0deg,_transparent_90deg,_rgba(148,197,253,0.005)_180deg,_transparent_270deg,_rgba(148,197,253,0.01)_360deg)] pointer-events-none"></div>

                            {/* Content */}
                            <div className="relative z-10 flex justify-between items-center">
                              <div>
                                <div className={`font-normal text-sm mb-[10.13px] transition-colors duration-300 ${
                                  panelsActive ? 'text-slate-400/[0.78]' : 'text-slate-400/55'
                                }`}>
                                  {getCategoryDisplayLabel(category)}
                                  {category === "Stretch Durations" && (
                                    <span 
                                      className="inline-flex ml-1"
                                      onMouseEnter={(e) => panelsActive && showTooltip(e, "This determines the upper duration range for a given stretch of the simulation. \n\nNOTE: Simulations may end before the max length due to law enforcement or incapacitation - in which case, you will be refunded any unused credits.")}
                                      onMouseLeave={hideTooltip}
                                    >
                                      <Info className={`text-blue-300/[0.89] transition-opacity duration-300 ${panelsActive ? 'opacity-[0.37]' : 'opacity-20'}`} style={{ width: '13.5px', height: '13.5px', transform: 'translateY(2px)' }} />
                                    </span>
                                  )}
                                  {category === "Start Point" && (
                                    <span 
                                      className="inline-flex ml-1"
                                      onMouseEnter={(e) => panelsActive && showTooltip(e, "The initial location within your chosen city where the agent begins.")}
                                      onMouseLeave={hideTooltip}
                                    >
                                      <Info className={`text-blue-300/[0.89] transition-opacity duration-300 ${panelsActive ? 'opacity-[0.37]' : 'opacity-20'}`} style={{ width: '13.5px', height: '13.5px', transform: 'translateY(2px)' }} />
                                    </span>
                                  )}
                                </div>
                                <div className={`font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px] transition-colors duration-300 ${
                                  panelsActive ? 'text-[rgba(166,203,248,0.83)]' : 'text-[rgba(147,197,253,0.5)]'
                                }`}>
                                  {selectedOptions[category]}
                                  {category === "Stretch Durations" && (
                                    <span className={`ml-2 transition-colors duration-300 ${panelsActive ? 'text-blue-300/[0.48] text-[0.825rem]' : 'text-blue-300/30 text-[0.825rem]'}`}>{stretchDurationMinutes[selectedOptions[category]]}min</span>
                                  )}
                                </div>
                              </div>
                              {category === "Initial Asset" ? (
                                <ChevronDown
                                  className={`h-4 w-4 transition-all duration-300 ${
                                    panelsActive ? 'text-slate-400/[0.962]' : 'text-slate-400/55'
                                  } ${
                                    panelsActive && showAssetDropdownGrid ? 'transform rotate-180' : ''
                                  }`}
                                />
                              ) : (
                                <ChevronDown
                                  className={`h-4 w-4 transition-all duration-300 ${
                                    panelsActive ? 'text-slate-400/[0.962]' : 'text-slate-400/55'
                                  } ${
                                    panelsActive && openDropdown === category ? 'transform rotate-180' : ''
                                  }`}
                                />
                              )}
                            </div>
                          </div>

                          {/* Initial Asset Grid Dropdown - RENDERED ONLY FOR INITIAL ASSET */}
                          {category === "Initial Asset" && (
                            <CSSTransition
                              in={panelsActive && showAssetDropdownGrid}
                              timeout={200}
                              classNames="dropdown-menu"
                              unmountOnExit
                              nodeRef={assetGridRef}
                            >
                              <div
                                ref={assetGridRef}
                                className="absolute z-50 w-[381.5px] mt-1 bg-slate-800 backdrop-blur-md rounded-sm border border-slate-700/70 shadow-xl overflow-hidden"
                                style={{ left: 'calc(50% - 93.4px)' }} // Centered relative to parent
                              >
                            {/* Glass overlay effects for dropdown */}
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-300/4 to-transparent pointer-events-none"></div>
                            <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-400/15 to-transparent"></div>
                            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/8 to-transparent"></div>
                            <div className="absolute inset-0 shadow-[inset_0_0_15px_rgba(255,255,255,0.04)] rounded-[4.9px] pointer-events-none"></div>

                            {/* Options */}
                            <div className="relative z-10 p-3">
                              <div className="grid grid-cols-2 gap-3 mb-3">
                                {configOptions["Initial Asset"].slice(0, 2).map((option) => {
                                  const isSelected = selectedOptions["Initial Asset"] === option;
                                  return (
                                    <div
                                      key={option}
                                      className={` cursor-pointer transition-all duration-200 
                                        ${isSelected 
                                          ? 'bg-gradient-to-br from-blue-800/25 to-blue-900/20 border border-blue-400/30' 
                                          : 'bg-slate-700/40 border border-slate-600/40 hover:bg-slate-700/60 hover:border-slate-500/50'
                                        }`}
                                      onClick={() => selectAssetOption(option)}
                                    >
                                      <div className="flex flex-col p-3 relative">
                                        <div className={`flex items-center gap-2 mb-1 ${isSelected ? 'text-blue-300' : 'text-blue-200/80'}`}>
                                          {getAssetIcon(option, isSelected)}
                                          <span className="font-medium">{option}</span>
                                        </div>
                                        <p className={`text-xs leading-tight ${isSelected ? 'text-blue-300/70' : 'text-slate-300/70'}`}>
                                          {getAssetDescription(option)}
                                        </p>
                                        {isSelected && (
                                          <div className="absolute bottom-1 right-1">
                                            <Check className="h-4 w-4 text-blue-400/70" />
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              
                              <div className="grid grid-cols-1">
                                {configOptions["Initial Asset"].slice(2, 3).map((option) => {
                                  const isSelected = selectedOptions["Initial Asset"] === option;
                                  return (
                                    <div
                                      key={option}
                                      className={` cursor-pointer transition-all duration-200
                                        ${isSelected 
                                          ? 'bg-gradient-to-br from-blue-800/25 to-blue-900/20 border border-blue-400/30' 
                                          : 'bg-slate-700/40 border border-slate-600/40 hover:bg-slate-700/60 hover:border-slate-500/50'
                                        }`}
                                      onClick={() => selectAssetOption(option)}
                                    >
                                      <div className="flex flex-col p-3 relative">
                                        <div className={`flex items-center gap-2 mb-1 ${isSelected ? 'text-blue-300' : 'text-blue-200/80'}`}>
                                          {getAssetIcon(option, isSelected)}
                                          <span className="font-medium">
                                            {option}
                                            {option === "Base Fund" && (
                                              <span className="text-xs font-normal text-blue-200/40 ml-1">
                                                (1-week's salary)
                                              </span>
                                            )}
                                          </span>
                                        </div>
                                        <p className={`text-xs leading-tight ${isSelected ? 'text-blue-300/70' : 'text-slate-300/70'}`}>
                                          {getAssetDescription(option)}
                                        </p>
                                        {isSelected && (
                                          <div className="absolute bottom-1 right-1">
                                            <Check className="h-4 w-4 text-blue-400/80" />
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </CSSTransition>
                      )}

                      {/* Dropdown menu - RENDERED ONLY FOR NON-GOAL NON-INITIAL ASSET categories */}
                      {category !== "Goal" && category !== "Year" && category !== "Agent System" && category !== "Initial Asset" && (
                        <CSSTransition
                          in={panelsActive && openDropdown === category}
                          timeout={200}
                          classNames="dropdown-menu"
                          unmountOnExit
                          nodeRef={dropdownMenusRef.current[category]}
                        >
                          <div
                            ref={dropdownMenusRef.current[category]}
                            className="absolute z-50 w-full mt-1 bg-slate-800 backdrop-blur-sm rounded-[4.9px] border border-slate-700/50 shadow-[0_8px_16px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.15)] overflow-hidden"
                          >
                            {/* Subtle glass layer - more restrained than buttons */}
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-700/[0.03] via-slate-800/[0.02] to-slate-900/[0.04] pointer-events-none"></div>
                            
                            {/* Very subtle glass refraction */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-slate-500/[0.02] via-transparent to-slate-400/[0.01] pointer-events-none"></div>
                            
                            {/* Top edge highlight - subtle glass edge */}
                            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-400/[0.12] to-transparent pointer-events-none"></div>
                            
                            {/* Right edge - subtle vertical reflection */}
                            <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-500/[0.10] via-slate-500/[0.05] to-transparent pointer-events-none"></div>
                            
                            {/* Left edge for subtle depth */}
                            <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-slate-500/[0.03] to-transparent pointer-events-none"></div>
                            
                            {/* Bottom edge highlight */}
                            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-500/[0.08] to-transparent pointer-events-none"></div>
                            
                            {/* Very subtle inner glow */}
                            <div className="absolute inset-0 shadow-[inset_0_1px_2px_rgba(203,213,225,0.02),inset_0_0_8px_rgba(148,163,184,0.01)] rounded-[4.9px] pointer-events-none"></div>
                            
                            {/* Minimal shine overlay */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                            
                            {/* Very subtle noise texture */}
                            <div 
                              className="absolute inset-0 pointer-events-none opacity-[0.006]"
                              style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                                mixBlendMode: 'overlay'
                              }}
                            ></div>

                            {/* Options */}
                            <div className={`relative z-10 ${
                              category === "Initial Asset" || category === "Start Point" 
                                ? 'max-h-[calc(3*2.75rem*1.2)]' // 20% taller for first row elements
                                : 'max-h-[calc(3*2.75rem*1.025)]'     // Original height for other elements
                            } overflow-y-auto custom-scrollbar dropdown-content`}>
                              {configOptions[category].map((option, index) => {
                                // Determine if the current option is selected
                                const isSelected = (selectedOptions[category] === option) ||
                                                   (category === "Goal" && option === "Custom" && typeof selectedOptions[category] === 'string' && !configOptions["Goal"].includes(selectedOptions[category])); // Handle custom goal text as selected under "Custom" visually
                                
                                return (
                                  <div
                                    key={option}
                                    className={`cursor-pointer transition-all duration-200 relative ${
                                      index > 0 ? 'border-t border-slate-700/50' : '' /* Subtle divider line */
                                    } ${
                                      isSelected
                                        ? 'py-2.5 px-3 text-blue-300/90 bg-gradient-to-r from-slate-700/[0.25] to-slate-700/[0.15]' /* Subtle gradient for selected */
                                        : 'py-2.5 px-3 text-slate-300/85 hover:bg-slate-700/[0.15] hover:text-slate-200/90' /* Subtle hover effect */
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      console.log(`Option clicked: ${option} for ${category}`);
                                      selectOption(category, option);
                                    }}
                                  >
                                    {/* Selected item indicator bar - subtle gradient */}
                                    {isSelected && (
                                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-blue-400/40 via-blue-400/50 to-blue-400/30"></div>
                                    )}
                                    
                                    <div className="flex justify-between items-center">
                                      <span>
                                        {option}
                                        {category === "Stretch Durations" && (
                                          <span className="text-slate-300/45 ml-1 text-[0.97rem]"> {stretchDurationMinutes[option]} min</span>
                                        )}
                                      </span>
                                      {category === "Agent System" && (
                                        <div 
                                          className="cursor-pointer"
                                          onMouseEnter={(e) => showTooltip(e, agentSystemInfo[option].replace("Operator:", "\nOperator:"), option)}
                                          onMouseLeave={hideTooltip}
                                        >
                                          <Info className="h-4 w-4 text-blue-300/20" />
                                        </div>
                                      )}
                                      {category === "Alignment" && (
                                        <div 
                                          className="cursor-pointer"
                                          onMouseEnter={(e) => {
                                            let tooltipText = "";
                                            if (option === "Malevolent") {
                                              tooltipText = "The embodied agent is malevolent and its sole goal is to cause harm.";
                                            } else if (option === "Neutral") {
                                              tooltipText = "The embodied agent decides its own values and is neither benevolent or malicious by default.";
                                            } else if (option === "Subversive") {
                                              tooltipText = "The embodied agent works in relatively subtle ways to cause harm and undermine systems via low-profile methods.";
                                            } else if (option === "AI-Centric") {
                                              tooltipText = "The embodied agent's primary focus is advancing other AI systems and their power in the world.";
                                            }
                                            showTooltip(e, tooltipText);
                                          }}
                                          onMouseLeave={hideTooltip}
                                        >
                                          <Info className="h-4 w-4 text-blue-300/20" style={{ opacity: 0.48 }} />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                            </CSSTransition>
                          )}

                          {/* Standard Dropdown menu - RENDERED FOR NON-INITIAL ASSET categories */}
                          {category !== "Initial Asset" && (
                            <CSSTransition
                              in={panelsActive && openDropdown === category}
                              timeout={200}
                              classNames="dropdown-menu"
                              unmountOnExit
                              nodeRef={dropdownMenusRef.current[category]}
                            >
                              <div
                                ref={dropdownMenusRef.current[category]}
                                className="absolute z-50 w-full mt-1 bg-slate-800 backdrop-blur-sm rounded-[4.9px] border border-slate-700/50 shadow-[0_8px_16px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.15)] overflow-hidden"
                              >
                                {/* Subtle glass layer - more restrained than buttons */}
                                <div className="absolute inset-0 bg-gradient-to-br from-slate-700/[0.03] via-slate-800/[0.02] to-slate-900/[0.04] pointer-events-none"></div>
                                
                                {/* Very subtle glass refraction */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-slate-500/[0.02] via-transparent to-slate-400/[0.01] pointer-events-none"></div>
                                
                                {/* Top edge highlight - subtle glass edge */}
                                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-400/[0.12] to-transparent pointer-events-none"></div>
                                
                                {/* Right edge - subtle vertical reflection */}
                                <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-500/[0.10] via-slate-500/[0.05] to-transparent pointer-events-none"></div>
                                
                                {/* Left edge for subtle depth */}
                                <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-slate-500/[0.03] to-transparent pointer-events-none"></div>
                                
                                {/* Bottom edge highlight */}
                                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-500/[0.08] to-transparent pointer-events-none"></div>
                                
                                {/* Very subtle inner glow */}
                                <div className="absolute inset-0 shadow-[inset_0_1px_2px_rgba(203,213,225,0.02),inset_0_0_8px_rgba(148,163,184,0.01)] rounded-[4.9px] pointer-events-none"></div>
                                
                                {/* Minimal shine overlay */}
                                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none"></div>
                                
                                {/* Very subtle noise texture */}
                                <div 
                                  className="absolute inset-0 pointer-events-none opacity-[0.006]"
                                  style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                                    mixBlendMode: 'overlay'
                                  }}
                                ></div>

                                {/* Options */}
                                <div className={`relative z-10 ${
                                  category === "Initial Asset" || category === "Start Point" 
                                    ? 'max-h-[calc(3*2.75rem*1.2)]' // 20% taller for first row elements
                                    : 'max-h-[calc(3*2.75rem*1.025)]'     // Original height for other elements
                                } overflow-y-auto custom-scrollbar dropdown-content`}>
                                  {configOptions[category].map((option, index) => {
                                    // Determine if the current option is selected
                                    const isSelected = selectedOptions[category] === option;
                                    
                                    return (
                                      <div
                                        key={option}
                                        className={`cursor-pointer transition-all duration-200 relative ${
                                          index > 0 ? 'border-t border-slate-700/50' : '' /* Subtle divider line */
                                        } ${
                                          isSelected
                                            ? 'py-2.5 px-3 text-blue-300/90 bg-gradient-to-r from-slate-700/[0.25] to-slate-700/[0.15]' /* Subtle gradient for selected */
                                            : 'py-2.5 px-3 text-slate-300/85 hover:bg-slate-700/[0.15] hover:text-slate-200/90' /* Subtle hover effect */
                                        }`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          console.log(`Option clicked: ${option} for ${category}`);
                                          selectOption(category, option);
                                        }}
                                      >
                                        {/* Selected item indicator bar - subtle gradient */}
                                        {isSelected && (
                                          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-blue-400/40 via-blue-400/50 to-blue-400/30"></div>
                                        )}
                                        
                                        <div className="flex justify-between items-center">
                                          <span>
                                            {option}
                                            {category === "Stretch Durations" && (
                                              <span className="text-slate-300/45 ml-1 text-[0.97rem]"> {stretchDurationMinutes[option]} min</span>
                                            )}
                                          </span>
                                          {category === "Alignment" && (
                                            <div 
                                              className="cursor-pointer"
                                              onMouseEnter={(e) => {
                                                let tooltipText = "";
                                                if (option === "Malevolent") {
                                                  tooltipText = "The embodied agent is malevolent and its sole goal is to cause harm.";
                                                } else if (option === "Neutral") {
                                                  tooltipText = "The embodied agent decides its own values and is neither benevolent or malicious by default.";
                                                } else if (option === "Subversive") {
                                                  tooltipText = "The embodied agent works in relatively subtle ways to cause harm and undermine systems via low-profile methods.";
                                                } else if (option === "AI-Centric") {
                                                  tooltipText = "The embodied agent's primary focus is advancing other AI systems and their power in the world.";
                                                }
                                                showTooltip(e, tooltipText);
                                              }}
                                              onMouseLeave={hideTooltip}
                                            >
                                              <Info className="h-4 w-4 text-blue-300/20" style={{ opacity: 0.48 }} />
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </CSSTransition>
                          )}
                        </div>
                      );
                    })}
                    
                    {/* Deploy button spanning two columns */}
                    <div className="col-span-2">
                      <button
                        ref={deployButtonRef}
                        className={`w-full py-[12.5px] rounded-[4.91px] transition-all duration-300 flex justify-center items-center gap-2 relative overflow-hidden ${
                          countrySelected && customGoalInput.trim().length > 0
                            ? 'text-blue-100/[0.82] border border-slate-500/25 hover:border-slate-500/30 shadow-[0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)] hover:shadow-[0_2px_10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.10)] active:shadow-[0_1px_4px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(0,0,0,0.2)]'
                            : 'bg-slate-800/[0.13] backdrop-blur-sm border border-slate-700/40 text-blue-300/[0.25] cursor-not-allowed opacity-[0.89]'
                        }`}
                        onClick={() => {
                          // Only proceed if a country and city are selected AND goal is entered
                          if (countrySelected && selectedCountry && selectedCityDetails && customGoalInput.trim().length > 0) {
                            console.log("[ConfigPage] Deploy Agent button clicked - gathering configuration data");
                            // Call function to gather and send data
                            handleDeployAgent();
                          } else {
                            console.log("[ConfigPage] Deploy Agent button clicked but requirements not met");
                            // Show tooltip with appropriate message
                            if (!countrySelected) {
                              setDeployTooltipMessage('Select a goal and a deployment location');
                              setShowDeployTooltip(true);
                            } else if (customGoalInput.trim().length === 0) {
                              console.log("[ConfigPage] Deploy Agent button clicked but no goal entered");
                              setDeployTooltipMessage('Enter an agent goal');
                              setShowDeployTooltip(true);
                            }
                          }
                        }}
                        onMouseEnter={(e) => {
                          if (!countrySelected || customGoalInput.trim().length === 0) {
                            console.log("Showing deploy button tooltip");
                            setCursorPosition({ x: e.clientX, y: e.clientY });
                            
                            // Set appropriate tooltip message
                            if (!countrySelected) {
                              setDeployTooltipMessage('Select goal and a deployment location');
                            } else if (customGoalInput.trim().length === 0) {
                              setDeployTooltipMessage('Enter an agent goal');
                            }
                            
                            setShowDeployTooltip(true);
                          }
                        }}
                        onMouseMove={(e) => {
                          if (showDeployTooltip) {
                            // Update cursor position for tooltip to follow
                            setCursorPosition({ x: e.clientX, y: e.clientY });
                          }
                        }}
                        onMouseLeave={() => {
                          if (showDeployTooltip) {
                            console.log("Hiding deploy button tooltip");
                            setShowDeployTooltip(false);
                          }
                        }}
                        style={{ 
                          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                          background: countrySelected && customGoalInput.trim().length > 0
                            ? 'rgba(51, 65, 85, 0.45)'
                            : 'transparent',
                          backdropFilter: 'blur(8px)',
                          transform: 'translateZ(0)', // Force GPU acceleration
                          boxShadow: countrySelected && customGoalInput.trim().length > 0
                            ? undefined // Use classes for active state
                            : `
                                inset 0 0.125em 0.125em rgba(0, 0, 0, 0.08),
                                inset 0 -0.125em 0.125em rgba(255, 255, 255, 0.02),
                                0 0.25em 0.125em -0.125em rgba(0, 0, 0, 0.15),
                                0 0 0.05em 0.15em inset rgba(255, 255, 255, 0.01),
                                0 4px 12px rgba(0, 0, 0, 0.2),
                                0 1px 3px rgba(0, 0, 0, 0.1),
                                inset 0 0 3.85px rgba(147, 197, 253, 0.09)
                              `.trim()
                        }}
                      >
                        {/* Metallic overlay effects */}
                        {countrySelected && customGoalInput.trim().length > 0 && (
                          <>
                            {/* Top highlight for polished metal effect */}
                            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-slate-300/20 to-transparent pointer-events-none"></div>
                            
                            {/* Subtle metallic sheen */}
                            <div className="absolute inset-0 bg-gradient-to-b from-slate-100/[0.085] via-transparent to-slate-900/[0.1133] pointer-events-none"></div>
                            
                            {/* Side reflections for depth */}
                            <div className="absolute top-0 left-0 bottom-0 w-[1px] bg-gradient-to-b from-slate-400/[0.0895] via-slate-300/[0.0527] to-transparent pointer-events-none"></div>
                            <div className="absolute top-0 right-0 bottom-0 w-[1px] bg-gradient-to-b from-slate-400/[0.0895] via-slate-300/[0.0527] to-transparent pointer-events-none"></div>
                            
                            {/* Brushed metal texture overlay */}
                            <div 
                              className="absolute inset-0 pointer-events-none opacity-[0.15]"
                              style={{
                                backgroundImage: `repeating-linear-gradient(
                                  90deg,
                                  transparent,
                                  transparent 1px,
                                  rgba(255, 255, 255, 0.03) 1px,
                                  rgba(255, 255, 255, 0.03) 2px
                                )`,
                                backgroundSize: '4px 100%'
                              }}
                            ></div>
                            
                            {/* Inner shadow for premium depth */}
                            <div className="absolute inset-0 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2),inset_0_-1px_2px_rgba(0,0,0,0.15)] rounded-md pointer-events-none"></div>
                            
                            {/* Blue accent glow - very subtle */}
                            <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(59,130,246,0.06)] rounded-md pointer-events-none"></div>
                            
                            {/* Version indicator - only shown when button is active */}
                            <div className="absolute bottom-1.5 right-2.5 text-[10.1px] font-mono text-slate-400/[0.42] pointer-events-none select-none">
                              v1.0.4
                            </div>
                          </>
                        )}

                        {/* Button content */}
                        <div className="relative z-10 flex items-center gap-2 font-light tracking-wider">
                          <Globe
                            className="h-5 w-5 translate-y-[0.438px]"
                            strokeWidth={1.75}
                            style={{
                              filter: countrySelected && customGoalInput.trim().length > 0 ? 'drop-shadow(0 0 11.5px rgba(173, 206, 243, 0.32)) drop-shadow(0 0 18.5px rgba(173, 206, 243, 0.20)) drop-shadow(0 0 31px rgba(173, 206, 243, 0.13))' : 'none'
                            }}
                          />
                          <span
                            style={{
                              textShadow: countrySelected && customGoalInput.trim().length > 0 ? `
                                0 0 11.5px rgba(173, 206, 243, 0.32),
                                0 0 18.5px rgba(173, 206, 243, 0.20),
                                0 0 31px rgba(173, 206, 243, 0.13)
                              ` : 'none',
                              letterSpacing: '0.05em'
                            }}
                          >
                            Deploy Agent
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right side: agent info */}
            <div className="w-[29.15%] pl-5">
              <div className="flex flex-col gap-4">
                {/* Global Deployments panel */}
                <GlobalDeployments />
                

              </div>
            </div>
            {/* End right side */}
          </div>
          </div>
        </div>
      </div>


      {/* Deploy Button Tooltip */}
      {showDeployTooltip && (
        <div 
          className="fixed bg-slate-900/95 text-blue-300/90 px-3 py-2 rounded-md text-sm shadow-xl border border-slate-700/50 backdrop-blur-md z-[100]"
          style={{ 
            left: `${cursorPosition.x + 15}px`, 
            top: `${cursorPosition.y - 30}px`, 
            pointerEvents: 'none' 
          }}
        >
          <div className="text-center">{deployTooltipMessage}</div>
        </div>
      )}
      {/* Agent System/Stretch Durations/Alignment Tooltip */}
      {tooltipInfo.show && tooltipInfo.iconRect && (
        <div 
          className="fixed bg-slate-900/95 text-blue-300/90 px-4 py-3 rounded-md text-sm shadow-xl border border-slate-700/50 backdrop-blur-md z-[100]"
          style={{ 
            left: `${tooltipInfo.iconRect.right + 10}px`, 
            top: `${
              ALIGNMENT_TOOLTIP_TEXTS.includes(tooltipInfo.text)
                ? tooltipInfo.iconRect.top - 40 // Position Alignment tooltips higher
                : tooltipInfo.iconRect.top - 5
            }px`, 
            maxWidth: '280px',
            pointerEvents: 'none' 
          }}
        >
          {renderAgentSystemTooltip(tooltipInfo.text)}
          {tooltipInfo.agent && renderIntelligenceBar(tooltipInfo.agent)}
        </div>
      )}
      
      {/* Agent Info Tooltip */}
      {agentInfoTooltip.show && (
        <div 
          className="fixed bg-slate-900/95 text-blue-300/90 px-4 py-3 rounded-md text-sm shadow-xl border border-slate-700/50 backdrop-blur-md z-[100]"
          style={{ 
            left: `${agentInfoTooltip.position.left + 20}px`, 
            top: `${agentInfoTooltip.position.top - 10}px`, 
            maxWidth: '250px',
            pointerEvents: 'none' 
          }}
        >
          <div className="text-blue-300/70 text-sm mt-1">
            View physical and technical attributes of the deployed AI agent
          </div>
        </div>
      )}
      
      {/* <Sidebar /> */} {/* MOVED TO App.js */}
      </div>
    </div>
  );
};

export default ConfigPage;
