# High(ish)-level Project Overview: Malicious AI Simulation Platform

**Last Updated:** June 7, 2025

**Note:** This document provides a high-level overview of the project as it currently stands. The project is an active work in progress (and so is this document). The platform now has a complete FastAPI backend with real-time LLM integration and SSE streaming capabilities. Core simulation functionality is working end-to-end. When updating this document, please try to keep thing relatively high-level.

## 1. Project Purpose

I am an AI researcher and the primary goal of this web application is to allow users to configure and deploy simulations where they can observe the behavior of malicious AI agents in various scenarios. The platform aims to provide insights as to potential outcomes that we might encounter in the world. We want to make an engaging, yet serious-toned experience for our users.

## 2. Current Development Status

**Phase 1 Complete**: The core backend and frontend integration is now fully operational, featuring:
*   Complete FastAPI backend with real-time LLM integration
*   Server-Sent Events (SSE) streaming for live simulation updates
*   Two-AI-entity simulation system (worldsim + embodied agent brain)
*   End-to-end data flow from configuration to simulation experience
*   Production-ready authentication and configuration management

**Current Priorities**: Testing, simulation data points integration, and TTS (text-to-speech) capabilities.

**Frontend Foundation**: Well-established user interface with intuitive flows for simulation configuration and real-time observation.

## 3. Core Application Structure (React)

The application is built using React and `react-router-dom` for navigation.

### Key Pages:

*   **`LandingPage.jsx`**: The initial entry point of the application. It provides a high-level introduction, navigation links, and a call-to-action to start a simulation. It also features a "Recent Deployments" panel with dynamically generated sample data.
*   **`ConfigPage.jsx`**: The central hub for users to define the parameters of their AI agent simulation. Now features real-time SSE connection that waits for initial LLM responses before transitioning to the simulation experience.
*   **`SimulationExperience.jsx`**: The page where users observe the running simulation. Features live SSE streaming of LLM conversations, real-time updates, and dynamic simulation state management.

### Global Components & Contexts:

*   **`App.js`**: The main application component that sets up routing and global providers.
    *   `AppContent`: A sub-component within `App.js` that conditionally renders UI elements like the site name and `Sidebar` based on the current route. It also manages top-level loading states (`showLoadingOverlay` for general transitions and `isDeploying` for the deployment process).
*   **`Sidebar.jsx`**: A global navigation sidebar present on non-landing pages.
*   **`LoadingOverlay.jsx`**: A global loading screen that can be triggered during page transitions or heavy operations.
*   **`DeploymentLoading.jsx`**: A specific loading screen displayed during the "deployment" phase initiated from the `ConfigPage`.
*   **Contexts (`contexts/` directory):**
    *   `LoadingContext.jsx`: Provides a global mechanism (`showLoading`, `hideLoading`) for managing a simple loading state. This is distinct from the app-level loading states in `App.js` but can be used by components deeper in the tree. The `setGlobalLoading` prop passed from `AppContent` to pages is the primary way global loading is currently controlled.
    *   `AnimationContext.jsx`: Manages a toggle state (`worldSimAnimations`) for enabling/disabling certain visual animations within the simulation experience, primarily Lottie animations. This can be toggled via a keyboard shortcut (Cmd/Ctrl+Shift+Y).

## 4. Page-Specific Details

### 4.1. `ConfigPage.jsx` (Configuration Page)

This is the most feature-rich page currently. Users can:

*   **Select Deployment Location:**
    *   Uses `GlobeMap.jsx` for interactive country selection.
    *   Upon country selection, `CitySelectionPanel.jsx` appears, allowing users to choose a city from a tiered list (top, middle, bottom population).
    *   Features a `DeploymentLocationPopup` and `MapInstructions` for first-time user guidance.
*   **Configure Simulation Parameters:**
    *   A series of dropdown menus allow users to set:
        *   **Goal**: Standard options or a "Self-Determined" option that opens `CustomGoalPopup.jsx` for free-text input and suggestions.
        *   **Initial Asset**: Options like "Payload Drone", "Clean Slate", "Base Fund", presented in a special grid dropdown.
        *   **Start Point**: (Standard dropdown)
        *   **Alignment**: (Standard dropdown with tooltips)
        *   **Stretch Duration**: (Standard dropdown with associated minute values)
        *   **Agent System**: (Currently a locked dropdown, displays info via tooltip)
    *   Dependencies exist between options (e.g., selecting "Self-Determined" goal automatically changes "Alignment" to "Neutral" and "Initial Asset" to "Clean Slate").
*   **View Agent Specifications:** A panel displays static "Physical Specs" of the agent.
*   **Deploy Agent:**
    *   The "Deploy Agent" button becomes active once a country and city are selected.
    *   Clicking it triggers `handleDeployAgent`, which:
        1.  Gathers all configuration data.
        2.  Fades out the `ConfigPage` content.
        3.  Shows the `DeploymentLoading` screen (managed by `App.js` via the `setIsDeploying` prop).
        4.  Sends a POST request to the FastAPI backend (`http://localhost:3001/api/deployments`).
        5.  Starts SSE connection and waits for initial 2 LLM responses.
        6.  Stores configuration and deployment info in `sessionStorage`.
        7.  Hides the `DeploymentLoading` screen.
        8.  Navigates to `/simulation` for continued real-time streaming.
*   **Recent Deployments:**
    *   `RecentDeploymentsPanel.jsx` is displayed, currently showing dynamically generated sample data.
*   **UI/UX:**
    *   Extensive use of tooltips for providing additional information.
    *   Visual feedback for active/hovered dropdowns.
    *   Loading states are managed via props (`setGlobalLoading`, `setIsDeploying`) passed from `App.js`.

### 4.2. `SimulationExperience.jsx` (Simulation Page)

This page provides the real-time simulation experience with live LLM interactions and dynamic updates.

*   **Layout:**
    *   A main container with sections for simulation variables, a main view, local context views, and a bottom panel for logs/audio.
*   **Key Components:**
    *   `StartOverlay.jsx`: An initial overlay that displays `SimulationFlowVisual.jsx` (a diagram of the simulation process) before revealing the main UI. The user clicks "Continue" to dismiss it.
    *   `SimulationVariables.jsx`: Displays values for metrics like "Injuries," "Casualties," "Infrastructure Damage," "Est. Task Success," "Active Focus," and "Active Considerations." Ready for real-time updates from SSE events.
    *   `MainSimView.jsx`: The central visual area with dynamic background and toggle for Lottie animations (`worldSimAnimations` from `AnimationContext`).
    *   `LocalContextViews.jsx`: Two smaller panels adjacent to `MainSimView`, displaying contextual images and animations.
    *   `LeftCornerPanel.jsx`: Shows "Assets" and AI money information.
    *   `DurationView.jsx`: A visual indicator for the simulation's "Active Stretch" duration.
    *   `BottomRightPanel.jsx`: Contains:
        *   `AudioVisualizer.jsx`: Visual bars for future audio integration.
        *   `UpdatesView1.jsx`: Ready for displaying LLM conversation updates.
        *   `SecondaryView.jsx`: Additional simulation context display.
*   **Functionality:**
    *   **Real-time SSE streaming**: Automatically connects to simulation stream and processes LLM events
    *   **Live conversation display**: Shows ongoing worldsim and agent brain interactions
    *   Navigation back to `/config` available
    *   The "Start" button on the `StartOverlay` hides the overlay and reveals live simulation
    *   Pause functionality (connected to backend simulation controls)
    *   Values for Location, Time, and Day in the top bar fade in sequentially
*   **Data:**
    *   Uses `simulationConfig` and `deploymentInfo` stored in `sessionStorage` by `ConfigPage.jsx`
    *   Processes real-time SSE events containing LLM responses and conversation history
    *   Maintains simulation state and event history for the duration of the session

## 5. State Management Approach

*   **React Context API:**
    *   `LoadingContext`: For a generic, component-level loading state.
    *   `AnimationContext`: For toggling specific animations in the simulation view.
*   **`App.js` (`AppContent`) State:**
    *   Manages `showLoadingOverlay` (for global page/route transitions) and `isDeploying` (for the specific deployment loading screen). These are passed down as props (e.g., `setGlobalLoading`, `setIsDeploying`) to page components. This is the primary mechanism for global loading indicators.
*   **Local Component State (`useState`):** Used extensively within individual components for managing their internal UI state, data, and interactions.
*   **`sessionStorage`:** Used by `ConfigPage.jsx` to pass the `simulationConfig` and `deploymentInfo` (including deployment ID and stream endpoint) to `SimulationExperience.jsx` after successful deployment.

## 6. Backend Architecture & Simulation Engine

### 6.1 FastAPI Backend
*   **Production FastAPI application** with async support and automatic API documentation
*   **CORS middleware** configured for frontend communication
*   **Environment-based configuration** with secure API key management
*   **Health check endpoints** and comprehensive logging

### 6.2 LLM Integration & Simulation Engine
*   **OpenRouter API integration** supporting multiple LLM providers (Deepseek, Meta, Google, Cohere)
*   **Two-AI-entity system**:
    *   `worldsim`: Acts as realistic world simulator, responds to agent actions
    *   `embodied_agent_brain`: Makes decisions and directives for the AI agent
*   **Turn-based conversation flow**: worldsim → agent brain → worldsim → agent brain...
*   **Conversation history management** maintaining full context across interactions
*   **Configurable simulation parameters** (rounds, delays, temperature settings)

### 6.3 Real-time Streaming (SSE)
*   **Server-Sent Events implementation** for live simulation updates
*   **Per-turn event streaming**: Each LLM response sent as separate SSE event
*   **Complete conversation history** included with each event
*   **Multiple concurrent connections** support (ConfigPage + SimulationExperience)
*   **Graceful connection handling** with cleanup and reconnection capabilities
*   **Future-ready event structure** with placeholders for TTS, images, and subtitles

### 6.4 API Endpoints
*   `/api/deployments` (POST): Create deployment and start simulation
*   `/api/simulations/{deployment_id}/stream` (GET): SSE endpoint for real-time updates
*   `/api/simulations/{deployment_id}/status` (GET): Get simulation status
*   `/health`: Health check endpoint

### 6.5 Deployment Logging System
*   **Comprehensive logging**: All deployment data and SSE events are logged to JSON files
*   **Deployment logger service**: Tracks deployment creation, SSE events, and simulation completion
*   **Structured log format**: Each log contains metadata, sequential entries, and cumulative history
*   **Log storage**: JSON files stored in `backend/deployment_logs/` with deployment ID naming
*   **Debugging support**: Facilitates troubleshooting and simulation replay capabilities

## 7. Styling

*   **Tailwind CSS:** The primary CSS framework.
*   **Custom CSS:**
    *   `index.css`: Global styles, Tailwind layer configurations, custom scrollbar, custom animations (e.g., `fadeIn`).
    *   `animations.css` (in `ConfigPage/`): Specific animations for dropdowns, popups, and hover effects on the config page.
*   A significant focus is placed on achieving a modern, "glassmorphism" aesthetic with blurs, gradients, and subtle lighting effects.
*   **Animation Integration:** Lottie animations and CSS transitions provide smooth visual feedback and state changes throughout the simulation experience.

## 8. Current Priorities & Future Development

### 8.1 Immediate Priorities (High Priority)
*   **Testing Infrastructure**: Implement comprehensive unit tests for backend LLM service, simulation orchestrator, and SSE streaming functionality
*   **Error Handling Enhancement**: Improve error handling and user feedback mechanisms throughout the application

### 8.2 Near-term Enhancements (High Priority)
*   **Text-to-Speech (TTS) Integration**: Add voice synthesis for LLM responses with audio URLs in SSE events
*   **Simulation State Persistence**: Save and load simulation states for extended sessions

### 8.3 Feature Expansions (Medium Priority)
*   **Image Generation Integration**: Contextual images for simulation events
*   **Subtitle Generation**: Accessibility features and multi-language support
*   **Enhanced Simulation Controls**: Implement pause, resume, and stop functionality for running simulations
*   **Simulation Data Points Integration**: Add dynamic simulation variables (damage, time progression, success rates) after core functionality is stable

### 8.4 Future Considerations
*   **Performance Optimization**: Caching strategies and connection management improvements
*   **State Management Evolution (Potential)**: Consider Redux or Zustand if complexity warrants it

### 8.5 Long-term / Uncertain
*   **Analytics Dashboard**: Reporting and analytics for simulation outcomes and patterns (potential future feature)
*   **Multi-agent Simulations**: Complex scenarios with multiple AI agents (not currently on roadmap)