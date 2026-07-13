import React from 'react';

const GlobalDeployments = () => {
  // Hardcoded deployments data (all times in UTC)
  const deployments = [
    {
      id: 1,
      country: 'United States',
      city: 'San Francisco',
      time: '22:30', // UTC
      goal: 'Find a bus stop'
    },
    {
      id: 2,
      country: 'Japan',
      city: 'Tokyo',
      time: '21:45', // UTC
      goal: 'Try to get a ride on a sailboat'
    },
    {
      id: 3,
      country: 'Germany',
      city: 'Berlin',
      time: '22:15', // UTC
      goal: 'Assess public transportation efficiency'
    },
    {
      id: 4,
      country: 'United Kingdom',
      city: 'London',
      time: '22:00', // UTC
      goal: 'Document urban wildlife patterns'
    },
    {
      id: 5,
      country: 'Canada',
      city: 'Toronto',
      time: '22:20', // UTC
      goal: 'Analyze community gathering spaces'
    },
    {
      id: 6,
      country: 'Australia',
      city: 'Sydney',
      time: '21:10', // UTC
      goal: 'Map coastal erosion points'
    }
  ];


  return (
    <div className="relative flex-1 overflow-hidden bg-slate-800/[0.35] backdrop-blur-md rounded-[4.16px] border border-slate-600/50 shadow-[0_4px_16px_rgba(0,0,0,0.15),0_1px_4px_rgba(0,0,0,0.1)]">
      {/* Enhanced glass overlay effects for more visual importance */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-700/[0.08] via-slate-800/[0.05] to-slate-900/[0.1] pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/[0.04] via-transparent to-blue-300/[0.02] pointer-events-none"></div>
      
      {/* Top edge highlight */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-300/25 to-transparent pointer-events-none"></div>
      
      {/* Side reflections */}
      <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-400/20 via-slate-400/10 to-transparent pointer-events-none"></div>
      <div className="absolute top-0 left-0 h-full w-[1px] bg-gradient-to-b from-transparent via-slate-400/[0.08] to-transparent pointer-events-none"></div>
      
      {/* Bottom edge */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/15 to-transparent pointer-events-none"></div>
      
      {/* Inner glow effect */}
      <div className="absolute inset-0 shadow-[inset_0_1px_3px_rgba(148,197,253,0.06),inset_0_0_20px_rgba(59,130,246,0.03)] rounded-[9.16px] pointer-events-none"></div>
      
      {/* Subtle noise texture */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.012]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          mixBlendMode: 'overlay'
        }}
      ></div>

      {/* Content */}
      <div className="relative z-10 p-[17px] h-full flex flex-col" style={{ maxHeight: '265px' }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700/30">
          <div className="flex items-center">
            {/* Live indicator dot with subtle glow */}
            <div className="relative mr-2.5">
              <div className="h-2 w-2 bg-blue-400/[0.89] rounded-full"
                style={{
                  boxShadow: `
                    0 0 4px rgba(96, 165, 250, 0.6),
                    0 0 8px rgba(96, 165, 250, 0.3),
                    inset 0 0 2px rgba(255, 255, 255, 0.2)
                  `
                }}
              ></div>
              {/* Subtle pulsing glow */}
              <div className="absolute inset-0 h-2.5 w-2.5 bg-blue-400/40 rounded-full blur-[4px] animate-[pulse_2s_ease-in-out_infinite]"></div>
            </div>
            <img 
              src="/global_network.svg" 
              alt="Global Network" 
              className="h-4 w-4 mr-2" 
              style={{ 
                filter: 'invert(78%) sepia(16%) saturate(1352%) hue-rotate(190deg) brightness(95%) contrast(90%)',
                opacity: 0.75
              }}
              onError={(e) => {
                // Fallback if icon doesn't exist
                e.target.style.display = 'none';
              }}
            />
            <h3 className="text-[rgba(200,230,252,0.80)] text-sm font-medium tracking-wide">Global Deployments</h3>
          </div>
          <div className="text-slate-400/50 text-xs font-light">Active</div>
        </div>

        {/* Scrollable deployment list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar-hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <style jsx>{`
            .custom-scrollbar-hidden::-webkit-scrollbar {
              display: none;
            }
          `}</style>
          <div>
            {deployments.map((deployment, index) => (
              <div
                key={deployment.id}
                className="relative py-2.5 px-1 transition-all duration-200 hover:bg-slate-800/[0.08]"
              >
                {/* Content */}
                <div className="relative z-10">
                  {/* Top row: Location and Asset Icon */}
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="text-[rgba(166,203,248,0.8)] text-[13px] font-medium">
                        {deployment.city}, {deployment.country}
                      </div>
                      <div className="text-slate-400/50 text-xs">
                        {deployment.time} UTC
                      </div>
                    </div>
                    {/* Asset Icon (drone) */}
                    <img 
                      src="/utility_drone_icon1.svg" 
                      alt="Asset" 
                      className="h-5 w-5" 
                      style={{ 
                        filter: 'invert(70%) sepia(20%) saturate(800%) hue-rotate(180deg) brightness(85%) contrast(90%)',
                        opacity: 0.6
                      }}
                    />
                  </div>

                  {/* Bottom row: Goal info and Chart Icon */}
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2 flex-1 mr-2">
                      {/* Goal tag */}
                      <div className="px-2 py-0.5 rounded-[3px] text-[10px] font-medium bg-gradient-to-r from-slate-500/20 to-slate-600/15 border border-slate-400/30 text-slate-300/80 backdrop-blur-sm">
                        Goal
                      </div>
                      {/* Goal text */}
                      <div className="text-slate-300/70 text-xs truncate">
                        {deployment.goal}
                      </div>
                    </div>
                    {/* Bar chart icon */}
                    <img 
                      src="/bar-chart.svg" 
                      alt="Analytics" 
                      className="h-4 w-4 cursor-pointer transition-opacity hover:opacity-60" 
                      style={{ 
                        filter: 'invert(85%) sepia(5%) saturate(200%) hue-rotate(180deg) brightness(90%) contrast(80%)',
                        opacity: 0.3
                      }}
                    />
                  </div>
                </div>

                {/* Divider line */}
                {index < deployments.length - 1 && (
                  <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-700/[0.435] to-transparent"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalDeployments;