import React, { useRef, useState, useEffect } from "react";

export default function WhiteboardCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState("#06b6d4"); // default cyan
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);

  // Initialize canvas with high DPI and black background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI screens
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // Initial background paint (dark slate matching the blueprint grid)
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw a subtle graph grid
    ctx.strokeStyle = "rgba(6, 182, 212, 0.05)";
    ctx.lineWidth = 0.5;
    const gridSize = 20;
    for (let x = 0; x < rect.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, rect.height);
      ctx.stroke();
    }
    for (let y = 0; y < rect.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = isEraser ? "#020617" : brushColor;
    
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();

    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Redraw subtle grid
    ctx.strokeStyle = "rgba(6, 182, 212, 0.05)";
    ctx.lineWidth = 0.5;
    const gridSize = 20;
    for (let x = 0; x < rect.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, rect.height);
      ctx.stroke();
    }
    for (let y = 0; y < rect.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }
  };

  const PRESET_BRUSH_COLORS = [
    { value: "#06b6d4", name: "Cyan" },
    { value: "#f43f5e", name: "Rose" },
    { value: "#10b981", name: "Emerald" },
    { value: "#f59e0b", name: "Amber" },
    { value: "#ffffff", name: "White" },
  ];

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded p-4 flex flex-col h-full min-h-[380px] shadow-lg font-mono">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
            WHITEBOARD // LOUSA_COLETIVA
          </span>
          <p className="text-[9px] text-slate-500 mt-0.5 uppercase">
            Desenhe livremente com o mouse ou caneta gráfica para debater com o time.
          </p>
        </div>
        <button
          onClick={clearCanvas}
          className="px-2 py-1 bg-rose-950/40 border border-rose-500/30 text-rose-400 hover:bg-rose-900/40 hover:text-rose-200 text-[9px] uppercase font-bold rounded cursor-pointer transition-all"
        >
          Limpar Lousa
        </button>
      </div>

      {/* Drawing board canvas container */}
      <div className="flex-1 relative border border-slate-800 rounded overflow-hidden bg-slate-950 min-h-[180px]">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full cursor-pencil touch-none"
        />
      </div>

      {/* Tools row */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Color Palette */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Brush:</span>
          <div className="flex gap-1.5 bg-slate-950 border border-slate-850 p-1 rounded">
            {PRESET_BRUSH_COLORS.map((col) => (
              <button
                key={col.value}
                onClick={() => {
                  setBrushColor(col.value);
                  setIsEraser(false);
                }}
                className={`w-5 h-5 rounded border cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
                  !isEraser && brushColor === col.value
                    ? "ring-1 ring-cyan-400 ring-offset-1 ring-offset-slate-900 scale-105"
                    : "opacity-70"
                }`}
                style={{ backgroundColor: col.value, borderColor: "rgba(255,255,255,0.1)" }}
                title={col.name}
              />
            ))}
            <button
              onClick={() => setIsEraser(true)}
              className={`w-5 h-5 rounded border bg-slate-800 flex items-center justify-center text-[10px] cursor-pointer hover:bg-slate-700 ${
                isEraser ? "ring-1 ring-rose-400 ring-offset-1 ring-offset-slate-900" : "opacity-70"
              }`}
              title="Borracha"
            >
              🧹
            </button>
          </div>
        </div>

        {/* Thickness */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Size:</span>
          <div className="flex gap-1 bg-slate-950 border border-slate-850 p-1 rounded">
            {[2, 4, 8, 12].map((size) => (
              <button
                key={size}
                onClick={() => setBrushSize(size)}
                className={`w-5 h-5 rounded text-[9px] font-bold font-mono transition-all cursor-pointer ${
                  brushSize === size
                    ? "bg-cyan-600 text-slate-950 font-bold"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {size}px
              </button>
            ))}
          </div>
        </div>

        {/* Status code */}
        <div className="text-[8px] text-slate-500 uppercase tracking-widest font-mono">
          {isEraser ? "MODE: ERASING_PX" : `COLOR: ${brushColor.toUpperCase()} // SIZE: ${brushSize}PX`}
        </div>
      </div>
    </div>
  );
}
