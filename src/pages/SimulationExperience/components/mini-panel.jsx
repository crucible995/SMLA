import { Brain } from "lucide-react"
import LiquidParticleBlob from "../../../components/LiquidParticleBlob"
import ErrorBoundary from "../../../components/ErrorBoundary"
import Subtitles from "../../../components/Subtitles"

export default function MiniPanel({ currentSpeaker, currentTime, currentTimestamps }) {
  console.log("[MiniPanel] Rendering mini panel with Deepseek Agent tag, increased height, and no estimated task success");
  return (
    <div className="bg-slate-800/40 backdrop-blur-[1px] rounded-b-md relative h-[235px]">
      {/* Background image */}
      <img
        src="/blue_test.png"
        alt="Blue Test"
        className="rounded-md opacity-[0.33] absolute inset-[8.2px] rounded-[7px] object-cover"
        style={{
          width: 'calc(100% - 16.8px)',
          height: 'calc(100% - 16.8px)',
        }}
      />  

      {/* Top left brain icon */}
      <div className="absolute top-[16px] left-4 pointer-events-none">
        <Brain className="h-8 w-8 text-blue-300/0" strokeWidth={1.85} />
        {console.log("[MiniPanel] Added top left brain icon at new position")}
      </div>

      {/* Background icon with thinking text - positioned underneath the glass effect */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ transform: 'translateY(5px)' }}>
        <Brain className="h-8 w-8 text-blue-300/0" strokeWidth={1.85} />
        <span className="text-xs text-blue-300/40 mt-2"></span>
        {console.log("[MiniPanel] Adjusted brain icon positioning after removing estimated task success header")}
      </div>
      
      {/* Glass effect with inner glow and border - with bottom border gap for tag */}
      <div
        className="absolute inset-[8.2px] rounded-[7px]"
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.75)', // Equivalent to bg-slate-800/60
          backdropFilter: 'blur(0.22px)',
          boxShadow: `
            inset 0 0 26px rgba(148, 163, 184, 0.22),
            0 0 10px rgba(147, 197, 253, 0.15),
            0 0 20px rgba(147, 197, 253, 0.1),
            0 2px 8px rgba(0, 0, 0, 0.2)
          `,
          border: '1px solid rgba(51, 65, 85, 0.5)',
          borderBottom: 'none', // Remove bottom border
        }}
      >
        {/* Add border */}
        <div className="absolute inset-x-0 top-0 h-[calc(100%-1px)] border rounded-[7px] border-slate-700/50"></div>
        
        {/* Liquid Particle Blob Overlay - TEMPORARILY DISABLED FOR PERFORMANCE + other reasons*/}
        {/* <ErrorBoundary fallback={null}>
          <div className="absolute inset-0 rounded-[7px] overflow-hidden pointer-events-none z-10 flex items-center justify-center">
            <LiquidParticleBlob
              width={260}
              height={190}
              speed={0.08}
              density={2.0}
              strength={0.4}
              insideColor="#3B82F6"
              outsideColor="#60A5FA"
              style={{
                opacity: 0.3,
                mixBlendMode: 'screen'
              }}
            />
          </div>
        </ErrorBoundary> */}
        {/* Centered Deepseek Agent tag - now appears connected to the panel */}
        <div
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 px-2 py-1 text-xs text-blue-300/60 backdrop-blur-sm rounded-t-md z-20 flex items-center gap-1 pointer-events-none"
          style={{
            backgroundColor: 'rgba(51, 65, 85, 0.18)',
            borderTop: '1px solid rgba(51, 65, 85, 0.5)',
            borderLeft: '1px solid rgba(51, 65, 85, 0.5)',
            borderRight: '1px solid rgba(51, 65, 85, 0.5)',
          }}
        >
          <Brain className="h-3 w-3" strokeWidth={1.5} style={{ transform: 'translateY(0.3px)' }} />
          <span>Deepseek Agent</span>
        </div>
        
      </div>

      <div className="relative h-full flex flex-col items-center justify-center p-3">
        {/* Subtitles for Embodied Agent - centered in the panel */}
        <Subtitles
          timestamps={currentTimestamps}
          currentTime={currentTime}
          isActive={currentSpeaker === 'embodied_agent_brain'}
          className="subtitle-embodied-agent"
        />
      </div>

    </div>
  )
}