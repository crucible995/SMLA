import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import SimulationFlowVisual from './SimulationFlowVisual';

/**
 * Test component for SimulationFlowVisual
 * 
 * This simple test harness allows us to verify:
 * 1. The visual appearance of the SimulationFlowVisual component
 * 2. The auto-fade functionality after 5 seconds
 * 3. The callback when the visual completes
 */
const TestFlowVisual = () => {
  const [visible, setVisible] = useState(true);
  const [testStatus, setTestStatus] = useState('Test running: Visual should disappear in 5 seconds');
  const [testComplete, setTestComplete] = useState(false);

  const handleComplete = () => {
    console.log('[TestFlowVisual] Flow visual completed callback received');
    setTestStatus('Test complete: Visual successfully faded out after 5 seconds');
    setTestComplete(true);
  };

  const resetTest = () => {
    console.log('[TestFlowVisual] Resetting test');
    setVisible(true);
    setTestStatus('Test running: Visual should disappear in 5 seconds');
    setTestComplete(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Test controls */}
      <div className="fixed top-4 left-4 z-[100] bg-slate-800 p-4 rounded-md border border-slate-700 shadow-lg">
        <h1 className="text-blue-300 text-lg font-medium mb-2">SimulationFlowVisual Test</h1>
        <div className="text-slate-300 mb-4">{testStatus}</div>
        
        {testComplete && (
          <button 
            onClick={resetTest}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
          >
            Run Test Again
          </button>
        )}
      </div>
      
      {/* Test container to match the simulation experience dimensions */}
      <div className="flex-grow flex items-center justify-center p-8">
        <div className="w-full" style={{ maxWidth: '68.7rem' }}>
          <div className="w-full bg-slate-800/30 backdrop-blur-md rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden relative h-[600px]">
            {/* The component being tested */}
            {visible && (
              <SimulationFlowVisual 
                visible={visible} 
                onComplete={handleComplete} 
              />
            )}
          </div>
        </div>
      </div>
      
      {/* Console output */}
      <div className="fixed bottom-4 right-4 z-[100] bg-slate-800 p-4 rounded-md border border-slate-700 shadow-lg max-w-[500px] max-h-[300px] overflow-auto">
        <h2 className="text-blue-300 text-sm font-medium mb-2">Console Output</h2>
        <pre className="text-slate-300 text-xs whitespace-pre-wrap">
          Test started at: {new Date().toLocaleTimeString()}
          {testComplete ? 
            `\nTest completed at: ${new Date().toLocaleTimeString()}` : 
            '\nWaiting for visual to fade out...'
          }
        </pre>
      </div>
    </div>
  );
};

// Render the test component
const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.render(<TestFlowVisual />, rootElement);
} else {
  console.error('Root element not found for mounting test component');
}

export default TestFlowVisual;
