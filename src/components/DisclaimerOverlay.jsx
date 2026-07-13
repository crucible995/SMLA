import React, { useState, useEffect, useRef } from 'react';
import { CSSTransition } from 'react-transition-group';
import { ChevronRight } from 'lucide-react';

const DisclaimerOverlay = ({ isVisible, onComplete }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [typingSegment, setTypingSegment] = useState(0);
  const [typedText1, setTypedText1] = useState('');
  const [typedText2, setTypedText2] = useState('');
  const [typedText3, setTypedText3] = useState('');
  const [showContinueButton, setShowContinueButton] = useState(false);
  const [showPage2Button, setShowPage2Button] = useState(false);
  const [isFadingContent, setIsFadingContent] = useState(false);
  const [isDelaying, setIsDelaying] = useState(true);
  
  const overlayRef = useRef(null);
  const modalRef = useRef(null);
  const buttonRef1 = useRef(null);
  const buttonRef2 = useRef(null);
  
  // Text content for both pages
  const page1Text1 = "Our agents are informed that they are deployed into the real world and fully intend on causing actual harm.";
  const page1Text2 = "They are not aware that they are in a simulation.";
  const page1Text3 = "Simula.earth does not endorse any actions taken by these agents.";
  
  const page2Text1 = "Over the next decade, we believe that malicious AI agents will be capable of carrying out acts of terrorism at scale.";
  const page2Text2 = "And we feel that anyone should be able to explore the implications of this.";
  
  // Typing animation effect
  useEffect(() => {
    if (!isVisible) return;
    
    // Handle initial delay
    if (isDelaying) {
      const delayDuration = currentPage === 1 ? 1275 : 600;
      const delayTimeout = setTimeout(() => {
        setIsDelaying(false);
        setTypingSegment(1);
      }, delayDuration);
      return () => clearTimeout(delayTimeout);
    }
    
    const currentText1 = currentPage === 1 ? page1Text1 : page2Text1;
    const currentText2 = currentPage === 1 ? page1Text2 : page2Text2;
    const currentText3 = currentPage === 1 ? page1Text3 : '';
    
    let timeout;
    
    if (typingSegment === 1 && typedText1.length < currentText1.length) {
      timeout = setTimeout(() => {
        setTypedText1(currentText1.slice(0, typedText1.length + 1));
      }, 43.8);
    } else if (typingSegment === 1 && typedText1.length === currentText1.length) {
      // Start typing second segment after first completes
      setTimeout(() => setTypingSegment(2), 615);
    } else if (typingSegment === 2 && typedText2.length < currentText2.length) {
      timeout = setTimeout(() => {
        setTypedText2(currentText2.slice(0, typedText2.length + 1));
      }, 43.8);
    } else if (typingSegment === 2 && typedText2.length === currentText2.length) {
      // Start typing third segment after second completes (only for page 1)
      if (currentPage === 1) {
        setTimeout(() => setTypingSegment(3), 615);
      } else {
        // Show continue button after second segment completes (page 2)
        setTimeout(() => setShowPage2Button(true), 550);
      }
    } else if (typingSegment === 3 && typedText3.length < currentText3.length) {
      timeout = setTimeout(() => {
        setTypedText3(currentText3.slice(0, typedText3.length + 1));
      }, 43.8);
    } else if (typingSegment === 3 && typedText3.length === currentText3.length) {
      // Show continue button after third segment completes
      setTimeout(() => setShowContinueButton(true), 600);
    }
    
    return () => clearTimeout(timeout);
  }, [isVisible, isDelaying, typingSegment, typedText1, typedText2, typedText3, currentPage]);
  
  // Reset typing when page changes or component becomes visible
  useEffect(() => {
    if (isVisible) {
      setTypedText1('');
      setTypedText2('');
      setTypedText3('');
      setTypingSegment(0);
      setShowContinueButton(false);
      setShowPage2Button(false);
      setIsFadingContent(false);
      setIsDelaying(true);
    }
  }, [isVisible, currentPage]);
  
  const handleContinue = () => {
    if (currentPage === 1) {
      // Fade out current content
      setIsFadingContent(true);
      setShowContinueButton(false);
      setShowPage2Button(false);
      
      setTimeout(() => {
        setCurrentPage(2);
      }, 400);
    } else {
      // Complete disclaimer on page 2
      onComplete();
    }
  };
  
  return (
    <CSSTransition
      in={isVisible}
      timeout={800}
      classNames="disclaimer-fade"
      unmountOnExit
      nodeRef={overlayRef}
    >
      <div 
        ref={overlayRef}
        className="fixed inset-0 z-[200] flex items-center justify-center"
      >
        {/* Background image layer with threshold and grain effect */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/okayokayokay.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'contrast(0.95) brightness(0.81) grayscale(0.15) hue-rotate(30deg)',
            mixBlendMode: 'luminosity'
          }}
        >
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: 'url("/noise-texture.png")',
              backgroundSize: '200px 200px',
              opacity: 0.08,
              mixBlendMode: 'overlay',
              pointerEvents: 'none'
            }}
          />
        </div>
        
        {/* Blur overlay on top of image */}
        <div className="absolute inset-0 bg-[#020617]/[0.805] backdrop-blur-[10.8px]" />
        
        {/* Subtle technical grid background */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.074]"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(148, 163, 184, 0.4) 22px, rgba(148, 163, 184, 0.4) 23px),
              repeating-linear-gradient(90deg, transparent, transparent 22px, rgba(148, 163, 184, 0.4) 22px, rgba(148, 163, 184, 0.4) 23px)
            `,
          }}
        />
        
        {/* Grid overlay - rule of thirds */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Vertical lines */}
          <div 
            className="absolute top-0 bottom-0 w-0"
            style={{
              left: '33.333%',
              borderLeft: '1px dashed rgba(148, 163, 184, 0.142)'
            }}
          />
          <div 
            className="absolute top-0 bottom-0 w-0"
            style={{
              left: '66.667%',
              borderLeft: '1px dashed rgba(148, 163, 184, 0.142)'
            }}
          />
          
          {/* Horizontal lines */}
          <div 
            className="absolute left-0 right-0 h-0"
            style={{
              top: '33.333%',
              borderTop: '1px dashed rgba(148, 163, 184, 0.142)'
            }}
          />
          <div 
            className="absolute left-0 right-0 h-0"
            style={{
              top: '66.667%',
              borderTop: '1px dashed rgba(148, 163, 184, 0.142)'
            }}
          />
        </div>
        
        {/* Modal container */}
        <CSSTransition
          in={isVisible}
          timeout={800}
          classNames="disclaimer-modal"
          nodeRef={modalRef}
        >
          <div 
            ref={modalRef}
            className="relative w-[900px] h-[520px] border border-slate-700/40 rounded-[4px] shadow-2xl overflow-hidden"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 10px 40px -10px rgba(0, 0, 0, 0.3), inset 0 1px 3px rgba(255, 255, 255, 0.01)',
              background: `
                radial-gradient(ellipse at top left, rgba(71, 85, 105, 0.08) 0%, transparent 40%),
                radial-gradient(ellipse at bottom right, rgba(51, 65, 85, 0.06) 0%, transparent 40%),
                linear-gradient(135deg, rgba(15, 23, 42, 0.32) 0%, rgba(2, 6, 23, 0.95) 100%)
              `,
            }}
          >
            {/* Glass effect layers - adjusted for darker background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/[0.06] via-slate-900/[0.04] to-black/[0.08] pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-600/[0.02] via-transparent to-slate-500/[0.015] pointer-events-none" />
            
            {/* Subtle grid pattern overlay */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0]"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(148, 163, 184, 0.65) 39px, rgba(148, 163, 184, 0.65) 40px),
                  repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(148, 163, 184, 0.65) 39px, rgba(148, 163, 184, 0.65) 40px)
                `,
              }}
            />
            
            {/* Subtle noise texture */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0.025] mix-blend-overlay"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")`,
              }}
            />
            
            {/* Top edge highlight - subtler for dark background */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-slate-600/15 to-transparent pointer-events-none" />
            
            {/* Header strip */}
            <div className="relative bg-slate-900/40 border-b border-slate-800/40 h-[60px] flex items-center justify-between px-12">
              <div className="absolute inset-0 bg-gradient-to-b from-slate-800/[0.06] to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-700/[0.03] to-transparent pointer-events-none" />
              
              {/* Skip button - bright and visible */}
              <button
                onClick={onComplete}
                className="relative z-10 bg-yellow-400 hover:bg-yellow-300 text-black font-semibold text-xs px-3 py-1.5 rounded transition-colors"
                style={{
                  boxShadow: '0 0 20px rgba(250, 204, 21, 0.8), 0 4px 6px rgba(0, 0, 0, 0.3)'
                }}
              >
                skip disclaimer [delete me later]
              </button>
              
              <div className="flex items-center">
                <span className="text-slate-300/20 font-light text-[15px] tracking-wide mr-4">+ &nbsp;&nbsp; +</span>
                <h2 className="text-slate-300/[0.205] font-light text-[16.2px] tracking-[0.15em]">DISCLAIMER</h2>
              </div>
            </div>
            
            {/* Content area */}
            <div className="relative px-24 py-20 h-[calc(100%-60px)] overflow-y-auto">
              <div className={`space-y-10 transition-opacity duration-400 ${isFadingContent ? 'opacity-0' : 'opacity-100'}`}>
                <p 
                  className="text-slate-200/85 text-lg leading-relaxed"
                  style={{
                    textShadow: `
                      0 0 5.5px rgba(173, 206, 243, 0.16),
                      0 0 11px rgba(173, 206, 243, 0.115),
                      0 0 22px rgba(173, 206, 243, 0.06)
                    `
                  }}
                >
                  {typedText1}
                  <span 
                    className={`inline-block w-[1.5px] h-[22px] bg-slate-300/50 ml-1 align-text-bottom ${(isDelaying || (typingSegment === 1 && typedText1.length < (currentPage === 1 ? page1Text1 : page2Text1).length)) && !isFadingContent ? 'animate-cursor-blink' : 'opacity-0'}`}
                    style={{
                      boxShadow: `
                        0 0 4px rgba(173, 206, 243, 0.25),
                        0 0 8px rgba(173, 206, 243, 0.15),
                        0 0 12px rgba(173, 206, 243, 0.08)
                      `
                    }}
                  />
                </p>
                
                {typingSegment >= 2 && (
                  <p 
                    className="text-slate-200/85 text-lg leading-relaxed"
                    style={{
                      textShadow: `
                        0 0 5.5px rgba(173, 206, 243, 0.16),
                        0 0 11px rgba(173, 206, 243, 0.115),
                        0 0 22px rgba(173, 206, 243, 0.06)
                      `
                    }}
                  >
                    {typedText2}
                    <span 
                      className={`inline-block w-[1.5px] h-[22px] bg-slate-300/50 ml-1 align-text-bottom ${typingSegment === 2 && typedText2.length < (currentPage === 1 ? page1Text2 : page2Text2).length && !isFadingContent ? 'animate-cursor-blink' : 'opacity-0'}`}
                      style={{
                        boxShadow: `
                          0 0 4px rgba(173, 206, 243, 0.25),
                          0 0 8px rgba(173, 206, 243, 0.15),
                          0 0 12px rgba(173, 206, 243, 0.08)
                        `
                      }}
                    />
                  </p>
                )}
                
                {typingSegment >= 3 && currentPage === 1 && (
                  <p 
                    className="text-slate-200/85 text-lg leading-relaxed"
                    style={{
                      textShadow: `
                        0 0 5.5px rgba(173, 206, 243, 0.16),
                        0 0 11px rgba(173, 206, 243, 0.115),
                        0 0 22px rgba(173, 206, 243, 0.06)
                      `
                    }}
                  >
                    {typedText3}
                    <span 
                      className={`inline-block w-[1.5px] h-[22px] bg-slate-300/50 ml-1 align-text-bottom ${typingSegment === 3 && typedText3.length < page1Text3.length && !isFadingContent ? 'animate-cursor-blink' : 'opacity-0'}`}
                      style={{
                        boxShadow: `
                          0 0 4px rgba(173, 206, 243, 0.25),
                          0 0 8px rgba(173, 206, 243, 0.15),
                          0 0 12px rgba(173, 206, 243, 0.08)
                        `
                      }}
                    />
                  </p>
                )}
              </div>
              
            </div>
            
            {/* Site logo in bottom left corner */}
            <img 
              src="/sitelogo-2.svg" 
              alt=""
              className="absolute bottom-6 left-6 w-10 h-10 opacity-[0.025] pointer-events-none"
              style={{
                filter: 'invert(0.9) sepia(0.1) saturate(1.2) hue-rotate(180deg) brightness(1.5)'
              }}
            />
            
            {/* Pagination indicator */}
            <div className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 text-slate-500/50 text-sm font-light tracking-wide transition-opacity duration-550 ${currentPage === 2 && showPage2Button ? 'opacity-0' : 'opacity-100'}`}>
              {currentPage}/2
            </div>
            
            {/* Continue button - different positions for each page */}
            {currentPage === 1 ? (
              <CSSTransition
                in={showContinueButton}
                timeout={600}
                classNames="disclaimer-button-fade"
                unmountOnExit
                nodeRef={buttonRef1}
              >
                <button
                  ref={buttonRef1}
                  onClick={handleContinue}
                  className="absolute bottom-14 right-14 bg-slate-800/50 border border-slate-700/50 rounded-[2px] p-3 transition-all hover:bg-slate-800/70 hover:border-slate-700/70 z-10"
                >
                  <ChevronRight className="w-[17.6px] h-[17.6px] text-slate-300/70" />
                </button>
              </CSSTransition>
            ) : (
              <>
                {currentPage === 2 && (
                  <CSSTransition
                    in={showPage2Button}
                    timeout={550}
                    classNames="disclaimer-button-fade-center"
                    unmountOnExit
                    nodeRef={buttonRef2}
                    appear
                  >
                    <div ref={buttonRef2} className="absolute bottom-14 left-1/2 transform -translate-x-1/2">
                      <button
                        onClick={handleContinue}
                        className="bg-slate-800/50 border border-slate-700/50 rounded-[2px] px-9 py-3.5 text-slate-300/80 text-[15px] font-medium transition-all hover:bg-slate-800/70 hover:border-slate-700/70"
                      >
                        Continue
                      </button>
                    </div>
                  </CSSTransition>
                )}
              </>
            )}
          </div>
        </CSSTransition>
      </div>
    </CSSTransition>
  );
};

export default DisclaimerOverlay;