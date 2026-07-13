import { useEffect, useRef, useState } from "react"

export default function AudioVisualizer() {
  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const contextRef = useRef(null)
  const analyserRef = useRef(null)
  const animationIdRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  // Visualizer options adapted to match app theme
  const opts = {
    smoothing: 0.7,
    fft: 8,
    minDecibels: -70,
    scale: 0.05,
    glow: 8,
    // Using pale blue colors to match the app theme
    color1: [147, 197, 253], // Blue-300 with higher opacity
    color2: [176, 224, 253], // Lighter blue
    color3: [116, 158, 210], // Slightly darker blue
    fillOpacity: 0.01,
    lineWidth: 1,
    blend: "screen",
    shift: 20,
    width: 23,
    amp: 0.6
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Initialize audio element
    const audio = new Audio('/tester.wav')
    audio.crossOrigin = "anonymous"
    audio.loop = true
    audioRef.current = audio

    // Set up Web Audio API
    const initAudio = () => {
      if (!contextRef.current) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        contextRef.current = audioContext
        
        const analyser = audioContext.createAnalyser()
        analyserRef.current = analyser
        
        const source = audioContext.createMediaElementSource(audio)
        source.connect(analyser)
        analyser.connect(audioContext.destination)
      }
    }

    // Shuffle array for frequency distribution
    const shuffle = [1, 3, 0, 4, 2]

    // Frequency data array
    let freqs

    // Utility function to create a number range
    const range = (i) => Array.from(Array(i).keys())

    // Pick a frequency for the given channel and value index
    const freq = (channel, i) => {
      const band = 2 * channel + shuffle[i] * 6
      return freqs[band] || 0
    }

    // Returns the scale factor for the given value index
    const scale = (i) => {
      const x = Math.abs(2 - i) // 2,1,0,1,2
      const s = 3 - x           // 1,2,3,2,1
      return (s / 3 * 0.5 + 0.5) * opts.amp // Ranges from 0.5 to 1 instead of 0.33 to 1
    }

    // Draw a wave path
    const path = (channel) => {
      const color = opts[`color${channel + 1}`].map(Math.floor)
      
      ctx.fillStyle = `rgba(${color}, ${opts.fillOpacity})`
      ctx.strokeStyle = `rgba(${color}, 0.067)`
      ctx.shadowColor = `rgba(${color}, 0.067)`
      
      ctx.lineWidth = opts.lineWidth
      ctx.shadowBlur = opts.glow
      ctx.globalCompositeOperation = opts.blend
      
      const m = canvas.height / 2 + 47
      const WIDTH = canvas.width
      const HEIGHT = canvas.height

      // Calculate spacing
      const offset = (WIDTH - 15 * opts.width) / 2
      const x = range(15).map(i => offset + channel * opts.shift + i * opts.width)
      
      // Calculate y values based on frequencies
      const y = range(5).map(i => Math.max(0, m - scale(i) * freq(channel, i)))
      

      ctx.beginPath()
      ctx.moveTo(0, m)
      ctx.lineTo(x[0], m + 1)
      
      ctx.bezierCurveTo(x[1], m + 1, x[2], y[0], x[3], y[0])
      ctx.bezierCurveTo(x[4], y[0], x[4], y[1], x[5], y[1])
      ctx.bezierCurveTo(x[6], y[1], x[6], y[2], x[7], y[2])
      ctx.bezierCurveTo(x[8], y[2], x[8], y[3], x[9], y[3])
      ctx.bezierCurveTo(x[10], y[3], x[10], y[4], x[11], y[4])
      
      ctx.bezierCurveTo(x[12], y[4], x[12], m, x[13], m)
      
      ctx.lineTo(WIDTH, m + 1)
      
      // Stroke only the wave portion
      ctx.stroke()
      
      // Complete the path for fill
      ctx.lineTo(WIDTH, HEIGHT)
      ctx.lineTo(0, HEIGHT)
      ctx.lineTo(0, m)
      
      ctx.fill()
    }

    // Animation loop
    const visualize = () => {
      if (!analyserRef.current) return

      analyserRef.current.smoothingTimeConstant = opts.smoothing
      analyserRef.current.fftSize = Math.pow(2, opts.fft)
      analyserRef.current.minDecibels = opts.minDecibels
      analyserRef.current.maxDecibels = 0
      analyserRef.current.getByteFrequencyData(freqs)
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Draw three wave layers
      path(0)
      path(1)
      path(2)

      animationIdRef.current = requestAnimationFrame(visualize)
    }

    // Handle keyboard shortcut
    const handleKeyDown = (e) => {
      if (e.metaKey && e.shiftKey && e.key === '7') {
        e.preventDefault()
        console.log('[AudioVisualizer] Command-Shift-7 detected')
        
        if (!contextRef.current) {
          initAudio()
          freqs = new Uint8Array(analyserRef.current.frequencyBinCount)
        }

        if (audioRef.current.paused) {
          contextRef.current.resume()
          audioRef.current.play()
          setIsPlaying(true)
          visualize()
        } else {
          audioRef.current.pause()
          audioRef.current.currentTime = 0
          setIsPlaying(false)
          if (animationIdRef.current) {
            cancelAnimationFrame(animationIdRef.current)
          }
          // Clear canvas
          ctx.clearRect(0, 0, canvas.width, canvas.height)
        }
      }
    }

    // Handle resize
    const handleResize = () => {
      const container = canvas.parentElement
      canvas.width = container.offsetWidth
      canvas.height = container.offsetHeight
      console.log('[AudioVisualizer] Canvas resized:', { width: canvas.width, height: canvas.height })
    }

    // Initial setup
    handleResize()
    
    // Event listeners
    window.addEventListener('resize', handleResize)
    window.addEventListener('keydown', handleKeyDown)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('keydown', handleKeyDown)
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  return (
    <div className="h-full w-full relative">
      {/* Grid background overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(148, 163, 184, 0.7) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.7) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px'
        }}
      />
      <canvas 
        ref={canvasRef} 
        className="w-full h-full relative z-10" 
        style={{
          boxShadow: 'inset 0 0 20px rgba(147, 197, 253, 0.0375), inset 0 0 40px rgba(147, 197, 253, 0.02)'
        }}
      />
    </div>
  )
}