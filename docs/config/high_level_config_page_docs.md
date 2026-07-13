# ConfigPage High-Level Documentation

## Overview

The ConfigPage is the primary interface for configuring and deploying AI agent simulations within the Simula.earth platform. It provides an intuitive, visually engaging interface where users can select deployment locations on a global map and configure various simulation parameters before launching their AI agent deployment.

## Core Components

### 1. **GlobeMap Component** (`GlobeMap.jsx`)
The centerpiece of the ConfigPage, displaying an interactive Mapbox globe with custom styling and functionality.

**Key Features:**
- Interactive globe visualization using Mapbox GL JS
- Country selection via click interactions
- City selection panel showing 3 representative cities per country
- Custom glass-effect UI overlays
- Deployment location popup for first-time users
- Map instructions overlay showing interaction hints
- Randomize location button for quick random city selection

**Technical Details:**
- Custom road layer hiding for cleaner visualization
- Brightness adjustments (96.5% brightness for subtle darkening)
- WebGL support detection with fallback messaging
- Custom cursor implementation
- Glass-effect navigation controls with adjusted opacity

### 2. **Configuration Options Panel**
A sophisticated dropdown system for selecting simulation parameters, now organized into two distinct sections for improved code modularity and maintainability.

**Layout Structure:**
The configuration panel within the left side (70.7% width) is now divided into two separate components:
- **Agent Goal Section**: A dedicated standalone element (flex: 1.45 proportion)
- **Configuration Grid**: A 2x3 grid for the remaining options (flex: 1.7 proportion)

**Configuration Categories:**
The main configuration area now contains 5 primary options (Agent System has been relocated to the Physical Specs panel):

1. **Agent Goal** - Primary objective of the AI agent (separate dedicated section)
   - Occupies its own distinct area on the left side of the configuration panel
   - Full height utilization for better visual hierarchy
   - No longer clickable - functionality is integrated directly into the element
   - Custom text input field with placeholder "Enter or select your goal..."
   - Two-column layout within the element:
     - **Staples column (left):** Pre-defined options with star icons
       - Societal Harm
       - Undetermined (triggers alignment/asset changes)
       - Empower Self
     - **Specific column (right):** Quick suggestions with refresh button
       - Find a plane
       - Target vehicles
       - Target government
   - No default selection - starts with empty goal
   - Character limit of 83 characters
   - No confirmation button needed - deployment uses whatever is typed/selected

**Configuration Grid (2x3 Layout):**
The remaining four configuration options are organized in a 2x3 grid structure, with the Deploy Agent button spanning the bottom row:

2. **Initial Asset** - Starting resources for the agent (Top Left)
   - Payload Drone (multi-purpose drone with sensors)
   - Clean Slate (no resources, requires ingenuity)
   - Base Fund (one week's average salary)

3. **Start Point** - Initial deployment location type (Top Right)
   - Vacant Home
   - Outdoors/Local Park (placeholder)

4. **Alignment** - Agent's ethical disposition (Bottom Left)
   - Malevolent
   - Neutral
   - Subversive
   - AI-Centric

5. **Stretch Duration** - Simulation runtime ranges (Bottom Right)
   - Low: 5-6 minutes
   - Moderate: 7-12 minutes
   - Extended: 15-20 minutes

6. **Deploy Agent Button** - Deployment trigger (Bottom Row, spanning two columns)
   - Integrated into the configuration grid
   - Becomes active only when both location and goal are selected
   - Shows contextual tooltips when requirements aren't met
   - Version indicator (v1.0.4) when active

### 3. **Physical Specs Panel**
Displays the embodied agent's physical specifications in a single-column layout with justified alignment:
- Body: Human Replica
- ID: Luma
- Mechanical Aptitude: Proficient
- **Agent System** - AI model provider (relocated from main configuration grid)
  - Deepseek (Orchestrator: R1, Operator: V3)
  - Meta (Llama models)
  - Google (Gemma models)
  - Cohere (Command A)

### 4. **Recent Deployments Panel** (`RecentDeploymentsPanel.jsx`)
Shows deployment history with statistics:
- Location of deployment
- Simulated runtime (days)
- Casualties count
- Injuries count
- Empty state for new users

### 5. **Server Status Indicator**
A real-time server status element positioned below the Physical Specs panel in the right column:
- Glass morphism styling consistent with other UI elements
- Activity icon with "Server Status" label
- Green status dot with subtle glow effect indicating server availability
- Provides visual confirmation that deployment infrastructure is operational
- Now part of the right column layout instead of next to the Deploy button

## User Flow

### Initial Experience
1. User arrives at ConfigPage with loading overlay transition
2. Deployment Location Popup appears over blurred map
3. After closing popup, map instructions fade in/out
4. Map becomes fully interactive

### Configuration Process
1. **Location Selection**
   - Click any country on the globe
   - City selection panel appears with 3 cities (top/middle/bottom tier by population)
   - Select a specific city for deployment
   
2. **Parameter Configuration**
   - Use dropdown menus to select options (except for Agent Goal)
   - Goal selection is integrated directly into the Agent Goal element
   - Type custom goals or click pre-defined options
   - Certain selections trigger automatic dependency updates
   
3. **Panel Activation & Configuration**
   - Configuration panels become interactive only when BOTH conditions are met:
     - A deployment location (country and city) is selected
     - An agent goal is entered (at least one character)
   - **Inactive Panel States:**
     - Reduced opacity and grayed-out styling
     - Cursor changes to "not-allowed"
     - Click interactions disabled with console logging
     - Hover effects and tooltips disabled
     - 300ms smooth transitions between active/inactive states
   - **Auto-close Behavior:**
     - Open dropdowns automatically close when panels become inactive
     - Prevents orphaned dropdown states in disabled panels

4. **Deployment**
   - Deploy Agent button becomes active only when both location and goal requirements are met
   - Hover tooltips indicate what's missing:
     - "Select deployment location above" if no location selected
     - "Enter an agent goal" if goal field is empty
   - Click triggers deployment sequence with loading animation
   - Configuration data sent to backend
   - Navigation to SimulationExperience page

## Key UI/UX Features

### Visual Design
- Glass morphism effects throughout (backdrop blur, semi-transparent backgrounds)
- Consistent blue color palette (blue-300/400 as primary)
- Smooth transitions and animations
- Custom cursor for map interactions
- Skeleton loaders for city data loading

### Interactive Elements
- **Conditional Interactivity:** Panels only respond to user input when activation conditions are met
- **State-aware Hover Effects:** Visual feedback only available when panels are active
- **Intelligent Tooltips:** Context-sensitive tooltips that disable when panels are inactive
- **Auto-close Dropdowns:** Open dropdowns automatically close when panels become inactive
- **Click-outside-to-close:** Standard dropdown closure behavior for active panels
- **Keyboard Support:** Enter to confirm selections (when panels are active)
- **Loading States:** Progress feedback during data fetching and transitions
- **Smooth Transitions:** 300ms duration for state changes between active/inactive modes

### Responsive Behavior
- Adaptive layout for different screen sizes
- Dynamic content sizing
- Overflow handling for lists
- Mobile-friendly touch interactions

## Component Dependencies

### Goal Configuration
- Goal functionality is fully integrated into ConfigPage component
- Constants defined directly in ConfigPage:
  - MAX_CHAR_LIMIT (83 characters)
  - STAPLE_OPTIONS array
- All goal options (staples and specific) use unified selection logic
- CustomGoalPopup component has been removed as it's no longer needed

### CitySelectionPanel (`CitySelectionPanel.jsx`)
- Displays 3 cities per country selection
- Skeleton loading states during data fetch
- City images with population data
- Auto-selection of random city after loading
- Scale transformation for visual emphasis

### DeploymentLocationPopup (`DeploymentLocationPopup.jsx`)
- First-time user guidance overlay
- Premium glass effect styling
- Fade-in/out animations
- "Continue" action to proceed

### MapInstructions (`MapInstructions.jsx`)
- Temporary overlay showing map controls
- Sequential fade-in of instruction lines
- Trillium Web font usage
- Auto-dismissal after display

## Data Flow

### Configuration State
- Centralized state management in ConfigPage component
- Automatic dependency resolution (e.g., Undetermined goal updates alignment)
- Session storage for passing config to simulation

### API Integration
- Mapbox API for map rendering and geocoding
- Mock server endpoint for deployment submissions
- City data from pre-filtered JSON (50k+ population)
- Country name mapping for data consistency

## Technical Considerations

### Performance
- Lazy loading of city images
- Debounced map interactions
- Optimized re-renders with React hooks
- WebGL performance monitoring

### Accessibility
- ARIA labels for interactive elements
- Keyboard navigation support
- Color contrast compliance
- Screen reader compatibility

### Error Handling
- WebGL support detection
- Network error fallbacks
- Invalid selection prevention
- Graceful degradation