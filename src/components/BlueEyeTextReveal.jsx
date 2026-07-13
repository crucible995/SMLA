import React, { useEffect, useRef } from 'react';
import './BlueEyeTextReveal.css';

class TextReveal {
  constructor(canvas, imgSrc, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", {
      willReadFrequently: true,
      alpha: false // Disable alpha for better performance
    });
    this.W = canvas.width;
    this.H = canvas.height;
    this.characters = options.characters || "✦❍QWERTYUIOPASDFGHJKLZXCVBNM*+";
    this.fontSize = options.fontSize || 10;
    this.fontFamily = options.fontFamily || "monospace";
    this.words = options.words || [
      "SIMULATE",
      "ANALYZE", 
      "PREDICT",
      "OBSERVE",
      "CONTROL",
      "DEFEND",
      "PROTECT"
    ];
    this.P = {
      grid: {
        size: options.gridSize || 10,
        contrast: options.contrast || 1.2,
        minBrightness: options.minBrightness || 0.15,
        textOpacity: options.textOpacity || 0.65
      },
      image: {
        brightness: options.imageBrightness || 1,
        contrast: options.imageContrast || 1.0
      }
    };
    this.scrambleInterval = options.scrambleInterval || 1500;
    this.scrambleAmount = options.scrambleAmount || 0.08;
    this.scrambleActive = true;
    this.coverCanvas = document.createElement("canvas");
    this.coverCanvas.width = this.W;
    this.coverCanvas.height = this.H;
    this.coverCtx = this.coverCanvas.getContext("2d");
    this.coverData = null;
    this.charGrid = [];
    this.charGridMap = new Map(); // Add map for O(1) lookups
    this.dirtyIndices = new Set(); // Track which cells need redrawing
    this.lastRenderTime = 0;
    this.targetFPS = 30; // Limit to 30 FPS
    this.frameInterval = 1000 / this.targetFPS;
    this.img = new Image();
    this.img.crossOrigin = "anonymous";
    this.img.onload = () => this._prepareCover();
    this.img.onerror = () => {
      console.error('[BlueEyeTextReveal] Failed to load image:', imgSrc);
    };
    this.img.src = imgSrc;
    this.container = canvas.parentElement; // This will be the canvas-container div
  }

  _prepareCover() {
    // Draw image to cover canvas
    this.coverCtx.fillStyle = "black";
    this.coverCtx.fillRect(0, 0, this.W, this.H);
    const scale = Math.max(this.W / this.img.width, this.H / this.img.height);
    const sw = this.img.width * scale;
    const sh = this.img.height * scale;
    const ox = (this.W - sw) / 2;
    const oy = (this.H - sh) / 2;
    this.coverCtx.filter = `brightness(${this.P.image.brightness}) contrast(${this.P.image.contrast})`;
    this.coverCtx.drawImage(this.img, ox, oy, sw, sh);
    this.coverCtx.filter = "none";
    this.coverData = this.coverCtx.getImageData(0, 0, this.W, this.H);
    
    this._generateCharGrid();
    this._placeWordsInGrid();
    this._render(true);
    this._startScrambling();
    
    // Start fade-in
    setTimeout(() => {
      if (this.container) {
        this.container.classList.add("visible");
      }
    }, 100);
  }



  _getRandomChar() {
    return this.characters.charAt(Math.floor(Math.random() * this.characters.length));
  }

  _placeWordsInGrid() {
    const { W, H, P } = this;
    const gridSize = P.grid.size;
    const cols = Math.floor(W / gridSize);
    const rows = Math.floor(H / gridSize);

    // Reset word characters
    this.charGrid.forEach((cell) => {
      cell.isWordChar = false;
    });

    // Place words randomly in grid
    this.words.forEach((word) => {
      const placementCount = Math.max(1, Math.floor(Math.random() * 2) + 1);

      for (let placement = 0; placement < placementCount; placement++) {
        const direction = Math.floor(Math.random() * 3); // 0=horizontal, 1=vertical, 2=diagonal
        let startX, startY, valid = false;
        let attempts = 0;

        while (!valid && attempts < 20) {
          attempts++;
          startX = Math.floor(Math.random() * cols);
          startY = Math.floor(Math.random() * rows);
          valid = true;

          if (direction === 0 && startX + word.length > cols) valid = false;
          else if (direction === 1 && startY + word.length > rows) valid = false;
          else if (direction === 2 && (startX + word.length > cols || startY + word.length > rows)) valid = false;

          if (valid) {
            for (let i = 0; i < word.length; i++) {
              let x, y;
              if (direction === 0) {
                x = (startX + i) * gridSize;
                y = startY * gridSize;
              } else if (direction === 1) {
                x = startX * gridSize;
                y = (startY + i) * gridSize;
              } else {
                x = (startX + i) * gridSize;
                y = (startY + i) * gridSize;
              }

              const cellIndex = this.charGridMap.get(`${x},${y}`);
              if (cellIndex !== undefined) {
                this.charGrid[cellIndex].char = word[i];
                this.charGrid[cellIndex].isWordChar = true;
                this.charGrid[cellIndex].brightness = Math.max(this.charGrid[cellIndex].brightness, 0.65);
                this.dirtyIndices.add(cellIndex);
              }
            }
          }
        }
      }
    });
  }

  _generateCharGrid() {
    const { W, H, P } = this;
    const gridSize = P.grid.size;
    const minBrightness = P.grid.minBrightness;

    this.charGrid = [];
    this.charGridMap.clear();

    let index = 0;
    for (let y = 0; y < H; y += gridSize) {
      for (let x = 0; x < W; x += gridSize) {
        const pi = (Math.floor(y) * W + Math.floor(x)) * 4;
        let gray = (this.coverData.data[pi] * 0.299 +
                    this.coverData.data[pi + 1] * 0.587 +
                    this.coverData.data[pi + 2] * 0.114) / 255;

        gray = Math.max(minBrightness, Math.min(1, (gray - 0.5) * P.grid.contrast + 0.5));

        const cell = {
          x,
          y,
          char: this._getRandomChar(),
          brightness: gray,
          isWordChar: false,
          index
        };

        this.charGrid.push(cell);
        this.charGridMap.set(`${x},${y}`, index);
        index++;
      }
    }
  }

  _render(forceFullRender = false) {
    const now = performance.now();
    const elapsed = now - this.lastRenderTime;

    // Throttle rendering to target FPS
    if (!forceFullRender && elapsed < this.frameInterval) {
      return;
    }

    this.lastRenderTime = now;

    const { ctx, W, H, P } = this;

    // Only clear and redraw if needed
    if (forceFullRender || this.dirtyIndices.size > this.charGrid.length * 0.3) {
      // Full render
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, W, H);

      // Batch similar styles together
      const styleGroups = new Map();

      this.charGrid.forEach((cell) => {
        const { brightness, isWordChar } = cell;
        const sizeFactor = isWordChar ? 0.8 : 0.5;
        const size = Math.round(this.fontSize * (sizeFactor + brightness * 0.8));
        const colorFactor = isWordChar ? 1.3 : 1.1;
        const finalBrightness = Math.min(1, brightness * colorFactor) * P.grid.textOpacity;
        const alpha = Math.round(finalBrightness * 100) / 100;

        const styleKey = `${isWordChar ? "bold" : "normal"}_${size}_${alpha}`;

        if (!styleGroups.has(styleKey)) {
          styleGroups.set(styleKey, []);
        }
        styleGroups.get(styleKey).push(cell);
      });

      // Render by style group
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      styleGroups.forEach((cells, styleKey) => {
        const [weight, size, alpha] = styleKey.split('_');
        ctx.font = `${weight === 'bold' ? 'bold ' : ''}${size}px ${this.fontFamily}`;
        ctx.fillStyle = `rgba(140, 180, 235, ${alpha})`;
        ctx.shadowColor = `rgba(140, 180, 235, ${alpha * 0.8})`;
        ctx.shadowBlur = 3;

        cells.forEach(cell => {
          ctx.fillText(cell.char, cell.x + P.grid.size / 2, cell.y + P.grid.size / 2);
        });
        
        // Reset shadow after each group
        ctx.shadowBlur = 0;
      });

      this.dirtyIndices.clear();
    } else if (this.dirtyIndices.size > 0) {
      // Partial render - only update dirty cells
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      this.dirtyIndices.forEach(index => {
        const cell = this.charGrid[index];
        const { x, y, char, brightness, isWordChar } = cell;

        // Clear the cell area
        ctx.fillStyle = "black";
        ctx.fillRect(x, y, P.grid.size, P.grid.size);

        // Draw the character
        const sizeFactor = isWordChar ? 0.8 : 0.5;
        const size = this.fontSize * (sizeFactor + brightness * 0.8);
        ctx.font = `${isWordChar ? "bold" : ""} ${size}px ${this.fontFamily}`;

        const colorFactor = isWordChar ? 1.3 : 1.1;
        const finalBrightness = Math.min(1, brightness * colorFactor) * P.grid.textOpacity;
        ctx.fillStyle = `rgba(140, 180, 235, ${finalBrightness})`;
        ctx.shadowColor = `rgba(140, 180, 235, ${finalBrightness * 0.8})`;
        ctx.shadowBlur = 45;

        ctx.fillText(char, x + P.grid.size / 2, y + P.grid.size / 2);
        
        // Reset shadow
        ctx.shadowBlur = 0;
      });

      this.dirtyIndices.clear();
    }
  }

  _startScrambling() {
    this.scrambleTimer = setInterval(() => {
      if (this.scrambleActive) {
        this._scrambleRandomChars();
      }
    }, this.scrambleInterval);
  }

  _scrambleRandomChars() {
    const numChars = Math.floor(this.charGrid.length * this.scrambleAmount);

    for (let i = 0; i < numChars; i++) {
      const randomIndex = Math.floor(Math.random() * this.charGrid.length);
      const cell = this.charGrid[randomIndex];

      // Only scramble non-word characters
      if (!cell.isWordChar) {
        cell.char = this._getRandomChar();
        this.dirtyIndices.add(randomIndex);
      }
    }

    this._render();
  }

  destroy() {
    if (this.scrambleTimer) {
      clearInterval(this.scrambleTimer);
    }
    this.scrambleActive = false;
  }
}

const BlueEyeTextReveal = ({ fadeOut = false, onReady }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const revealInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = 650;
    canvas.height = 650;

    // Pass the container element to TextReveal
    revealInstanceRef.current = new TextReveal(
      canvas,
      "/anothereyeblack.jpg",
      {
        gridSize: 9.5,
        fontSize: 10.5,
        characters: "✦❍QWERTYUIOPASDFGHJKLZXCVBNM*+",
        contrast: 0.95,
        minBrightness: 0.15,
        textOpacity: 0.255,
        imageBrightness: 1,
        imageContrast: 1.0,
        scrambleInterval: 1180,
        scrambleAmount: 0.08,
        words: []
      }
    );

    if (onReady) {
      setTimeout(onReady, 100);
    }

    return () => {
      if (revealInstanceRef.current) {
        revealInstanceRef.current.destroy();
      }
    };
  }, [onReady]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 10001,
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 500ms ease-out'
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, rgba(30, 58, 138, 0.15) 0%, rgba(0, 0, 0, 0) 80%)'
          /* maybe use 50% for the 2nd above percentage? idk. that is what it was originally at*/
        }}
      />
      <div
        ref={containerRef}
        className="canvas-container"
        style={{
          width: 'auto',
          height: 'auto',
          maxWidth: '90%',
          maxHeight: '90%',
          opacity: 0,
          position: 'relative',
          maskImage: 'radial-gradient(ellipse at center, black 42%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 42%, transparent 75%)'
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            maxWidth: '800px',
            maxHeight: '800px',
            objectFit: 'contain',
            touchAction: 'none'
          }}
        />
      </div>
    </div>
  );
};

export default BlueEyeTextReveal;