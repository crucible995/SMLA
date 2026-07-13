import React, { useEffect, useState } from 'react';
import { Info } from 'lucide-react';

const AgentInfoPanel = ({ 
  agentInfo, 
  selectedAgentSystem, 
  agentSystemInfo,
  onTooltipShow,
  onTooltipHide,
  className = ""
}) => {
  const [currentAgentSystem, setCurrentAgentSystem] = useState(selectedAgentSystem);

  useEffect(() => {
    if (selectedAgentSystem !== currentAgentSystem) {
      console.log(`Agent System updated to: ${selectedAgentSystem}`);
      setCurrentAgentSystem(selectedAgentSystem);
    }
  }, [selectedAgentSystem, currentAgentSystem]);
  return (
    <div className={`agent-info-panel ${className}`}>
            <div 
        className="relative bg-gradient-to-br from-slate-900/[0.42] to-slate-900/[0.37] backdrop-blur-md rounded-[3.9px] border border-slate-400/[0.28] shadow-lg"
        style={{ boxShadow: 'inset 0 0 22px rgba(147, 197, 253, 0.48), inset 0 0 15px rgba(147, 197, 253, 0.42)' }}
      >
        {/* Glass overlay effects - adjusted for brighter background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-100/[0.06] to-transparent pointer-events-none rounded-[3.9px]"></div>
        <div className="absolute top-0 right-0 h-full w-[1px] bg-gradient-to-b from-slate-300/[0.18] to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-300/[0.12] to-transparent"></div>
        <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.25)] rounded-[3.9px] pointer-events-none"></div>
        
        {/* Content */}
        <div className="relative z-10 p-[13.3px]">
          {/* Flex Layout with Dividers */}
          <div className="flex items-center">
            <div className="flex-1 flex flex-col items-center">
              <div className="text-slate-300/[0.647] text-[11.5px] font-light mb-1 whitespace-nowrap">Body</div>
              <div className="text-slate-100/[0.7] text-[12.5px] font-medium font-mono whitespace-nowrap" style={{ textShadow: '0 0 8px rgba(186, 230, 253, 0.4)' }}>{agentInfo.Body}</div>
            </div>
            
            <div className="h-5 w-px bg-slate-400/[0.26] mx-3.5"></div>

            <div className="flex-1 flex flex-col items-center">
              <div className="text-slate-300/[0.647] text-[11.5px] font-light mb-1 whitespace-nowrap">ID</div>
              <div className="text-slate-100/[0.7] text-[12.5px] font-medium font-mono whitespace-nowrap" style={{ textShadow: '0 0 8px rgba(186, 230, 253, 0.4)' }}>{agentInfo.ID}</div>
            </div>
            
            <div className="h-5 w-px bg-slate-400/[0.26] mx-3.5"></div>

            <div className="flex-1 flex flex-col items-center">
              <div className="flex items-center mb-1">
                <span className="text-slate-300/[0.647] text-[11.5px] font-light whitespace-nowrap">Agent System</span>
                <span 
                  className="inline-flex ml-1 cursor-pointer"
                  onMouseEnter={(e) => onTooltipShow && onTooltipShow(e, `This represents the model provider that is used for the agent's 2-model framework.\n\n\nActive Models\n${'-'.repeat(12)}\n${agentSystemInfo[selectedAgentSystem].replace("Operator:", "\nOperator:")}`)}
                  onMouseLeave={onTooltipHide}
                >
                  <Info className="text-blue-300" style={{ opacity: 0.40, width: '10px', height: '10px', transform: 'translateY(0.5px)' }} />
                </span>
              </div>
              <div 
                className="text-blue-200/[0.72] text-[12.5px] font-medium font-mono whitespace-nowrap"
                style={{ textShadow: '0 0 8px rgba(161, 219, 250, 0.4)' }}
              >
                {selectedAgentSystem}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentInfoPanel;