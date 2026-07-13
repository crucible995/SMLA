import React from 'react';
import ReactDOM from 'react-dom';
import SimulationFlowVisual from './pages/SimulationExperience/components/SimulationFlowVisual';

// Simple test to render the SimulationFlowVisual component and check arrow sizes
console.log('Testing SimulationFlowVisual with 20% smaller arrows');

// Create a test container
const testContainer = document.createElement('div');
document.body.appendChild(testContainer);

// Render the component
ReactDOM.render(
  <SimulationFlowVisual 
    visible={true} 
    onComplete={() => console.log('Component animation completed')} 
  />, 
  testContainer
);

// Log that arrows should now be 32x16 instead of 40x20
console.log('Arrow dimensions should be 32x16px (was 40x20px)');
console.log('Arrow SVG elements:', 
  document.querySelectorAll('svg[width="32"][height="16"]').length === 3 
    ? 'All 3 arrows correctly sized' 
    : 'Arrow sizing issue detected'
);

// Clean up after 10 seconds to allow time to see the component
setTimeout(() => {
  ReactDOM.unmountComponentAtNode(testContainer);
  document.body.removeChild(testContainer);
  console.log('Test completed and cleaned up');
}, 10000);
