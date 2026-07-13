# Configuration Data Handling Documentation

This document serves as the source of truth for understanding how user input is gathered and sent to the backend from the ConfigPage component.

## Overview

The ConfigPage component manages all user selections and configuration options for deploying AI agent simulations. Data is collected through various UI components and sent to the backend endpoint `http://localhost:3001/deployments` as a POST request.

## Data Structure Sent to Backend

The complete payload structure sent to the backend includes:

```javascript
{
  // Configuration options
  configuration: {
    goal: string,                    // User-selected or custom goal
    initialAsset: string,            // Selected starting resource
    startPoint: string,              // Initial deployment location type
    alignment: string,               // Agent's ethical disposition
    stretchDuration: string,         // Selected duration range
    stretchDurationMinutes: string,  // Actual minute range (e.g., "7-12")
    agentSystem: string              // AI model provider
  },
  // Location details
  location: {
    country: string,                 // Selected country name
    city: string,                    // Selected city name
    population: number               // City population
  },
  // Agent physical specifications
  agentSpecs: {
    Body: "Human Replica",
    ID: "Luma",
    "Mechanical Aptitude": "Proficient",
    "Broadcast Detection": "Radio signals"
  }
}
```

## User Input Gathering Components

### 1. Agent Goal Selection

**Component:** Integrated directly into ConfigPage (`src/pages/ConfigPage/ConfigPage.jsx`)

The Agent Goal is selected through an integrated interface within the Agent Goal element itself:

- **Input Field:** Custom text input with placeholder "Enter or select your goal..."
  - 83 character limit with enforcement
  - No default selection - starts empty

- **Two-Column Layout:**
  - **Left Column - Staples:** Pre-defined goals with star icons:
    - "Societal Harm"
    - "Undetermined"
    - "Empower Self"
  
  - **Right Column - Specific:** Quick suggestions with refresh button:
    - "Find a plane"
    - "Target vehicles"
    - "Target government"

**Integration Flow:**
1. The Agent Goal element (spans 2 rows vertically) is no longer clickable
2. User can type directly in the input field or click any option
3. Clicking a Staple or Specific option populates the input field
4. No confirmation needed - deployment uses whatever is typed/selected
5. The selected goal is stored in `selectedOptions["Goal"]` in real-time

**Note:** The CustomGoalPopup component has been removed. Constants (MAX_CHAR_LIMIT, STAPLE_OPTIONS) are now defined directly in ConfigPage for better organization. All goal options now use unified selection logic for consistent behavior.

### 2. Location Selection

**Component:** GlobeMap (`src/pages/ConfigPage/components/GlobeMap.jsx`)

Users select deployment location through an interactive Mapbox globe:

1. Click any country on the globe
2. CitySelectionPanel appears showing 3 representative cities
3. Cities are automatically fetched from pre-filtered JSON data (50k+ population)
4. One city is auto-selected randomly after loading
5. User can change selection by clicking a different city

**Data Flow:**
- Country selection triggers `onCitiesDisplayed` callback
- City selection triggers `onCitySelected` callback
- Selected location stored in component state:
  - `selectedCountry`: Country name
  - `selectedCityDetails`: Object with city name and population

### 3. Configuration Dropdowns

Standard dropdown menus collect the following options:

- **Initial Asset** (Custom grid dropdown)
  - "Payload Drone" - Multi-purpose drone with sensors
  - "Clean Slate" - No starting resources
  - "Base Fund" - One week's average salary

- **Start Point**
  - "Vacant Home"
  - "Outdoors/Local Park" (placeholder)

- **Alignment**
  - "Malevolent"
  - "Neutral"
  - "Subversive"
  - "AI-Centric"

- **Stretch Duration**
  - "Low" (5-6 minutes)
  - "Moderate" (7-12 minutes)
  - "Extended" (15-20 minutes)

### 4. Agent System Selection

Located in the Physical Specs panel (right side), not in main grid:
- "Deepseek" (Orchestrator: R1, Operator: V3)
- "Meta" (Llama models)
- "Google" (Gemma models)
- "Cohere" (Command A)

## Nuanced Interactions and Dependencies

### Undetermined Goal Selection

When "Undetermined" is selected as the goal, it triggers automatic updates:

1. **Alignment Change:** If current alignment is "Malevolent", it automatically changes to "Neutral"
2. **Initial Asset Change:** Automatically changes to "Clean Slate" regardless of previous selection

Implementation in `selectGoalOption` function (ConfigPage.jsx:310-343):
- Checks if new goal is "Undetermined"
- Updates both alignment and initial asset in the same state update
- Ensures consistency of agent configuration

### Neutral Alignment Selection

When "Neutral" is selected as the alignment while goal is "Societal Harm":
- Automatically changes goal to "Undetermined"
- Implemented in `selectOption` function (ConfigPage.jsx:438-449)

### Custom Goal Input Behavior

The integrated goal selection provides immediate feedback:
- Input field updates in real-time as user types
- Clicking any option immediately populates the input
- Character counter shows when approaching 83 character limit
- All options remain clickable regardless of current selection
- No popup or confirmation step required

### Panel Activation State System

The configuration panels implement a sophisticated state management system that controls when users can interact with configuration options. This ensures a logical flow through the configuration process.

**Panel Activation Conditions:**
Configuration dropdowns become active only when BOTH conditions are met:
- A deployment location is selected (both country AND city)
- Agent goal input contains at least one character

**Active Panel Behavior:**
- Full interactivity with hover effects and click handlers
- Normal opacity and color styling
- Dropdown menus can be opened and closed
- Tooltip information available on hover

**Inactive Panel Behavior:**
- Reduced opacity (0.97) with grayed-out text colors
- `cursor-not-allowed` styling
- Click events are ignored with console logging
- Hover effects and tooltips disabled
- Smooth 300ms transition animations between states

**Auto-close Functionality:**
- When panels become inactive, any open dropdowns automatically close
- Prevents users from having orphaned open dropdowns in disabled state
- Implemented via `useEffect` hook monitoring activation conditions

### Deployment Button State

The "Deploy Agent" button has conditional states:
- **Disabled:** When no location is selected OR no goal is entered
  - Shows contextual tooltips:
    - "Select deployment location above" (no location)
    - "Enter an agent goal" (no goal text)
  - Reduced opacity and no hover effects
- **Enabled:** When both location and goal requirements are met
  - Shows version indicator (v1.0.4)
  - Full hover effects and glass morphism styling

## Data Submission Flow

### 1. Pre-submission Validation

Before deployment, the system checks:
- Country is selected (`countrySelected` state)
- City details are available (`selectedCityDetails` object)
- All configuration options have values (defaults provided)

### 2. Deployment Sequence

When user clicks "Deploy Agent":

1. **Payload Creation** (ConfigPage.jsx:474-495)
   - Gathers all configuration options
   - Includes location details
   - Adds agent physical specifications

2. **UI Transitions**
   - ConfigPage content fades out (500ms)
   - DeploymentLoading screen appears
   - Loading animation plays during backend processing

3. **Backend Request** (ConfigPage.jsx:510-517)
   - POST request to `http://localhost:3001/deployments`
   - Headers: `Content-Type: application/json`
   - Full payload sent as JSON body

4. **Response Handling**
   - Success: Stores config in sessionStorage and navigates to `/simulation`
   - Failure: Reverts UI changes and keeps user on ConfigPage

### 3. Session Storage

Configuration is stored for the simulation experience:
```javascript
sessionStorage.setItem('simulationConfig', JSON.stringify(payload));
```

This allows the SimulationExperience page to access the user's configuration.

## Server Status Indicator

A real-time server status element shows backend availability:
- Located next to Deploy Agent button
- Shows green dot when servers are operational
- Glass morphism styling consistent with UI
- Activity icon with "Servers" label

## State Management

All configuration state is centralized in the ConfigPage component:

```javascript
const [selectedOptions, setSelectedOptions] = useState({
  "Goal": "",  // No default selection
  "Initial Asset": "Payload Drone",
  "Start Point": "Vacant Home",
  "Alignment": "Malevolent",
  "Stretch Duration": "Moderate",
  "Agent System": "Deepseek"
});
```

Updates flow through:
- `selectOption()` for standard dropdowns
- `handleCustomGoalChange()` for typing in goal input
- `selectGoalOption()` for clicking both Staple and Specific options (unified logic)
- `selectAssetOption()` for asset grid
- Direct state updates trigger re-renders and UI updates

## Error Handling

The system includes several error prevention mechanisms:
- Character limit enforcement for custom goals
- Tooltip warnings for invalid states
- Deployment button disabled without location selection
- Network error handling with UI reversion
- WebGL support detection for map rendering