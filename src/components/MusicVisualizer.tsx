import React, { useEffect, useState } from "react";

interface MusicVisualizerProps {
  isPlaying: boolean;
  stationName?: string;
}

export default function MusicVisualizer({ isPlaying, stationName }: MusicVisualizerProps) {
  const [barHeights, setBarHeights] = useState<number[]>(Array(16).fill(10));

  // Simulate equalizer animation if playing
  useEffect(() => {
    if (!isPlaying) {
      setBarHeights(Array(16).fill(8));
      return;
    }

    const interval = setInterval(() => {
      setBarHeights(
        Array(16)
          .fill(0)
          .map(() => Math.floor(Math.random() * 85) + 15)
      );
    }, 120);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 flex flex-col justify-center items-center h-full min-h-[380px] shadow-lg text-center space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">
          Estúdio Acústico & Som
        </span>
        <h3 className="text-xl font-display font-semibold text-slate-100">
          Visualizador de Áudio
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          {isPlaying 
            ? `Sintonizado e tocando: ${stationName || "Estação Online"}` 
            : "Sintonize uma rádio no cabeçalho para ver as frequências de som pulsares!"}
        </p>
      </div>

      {/* Visualizer bars */}
      <div className="flex items-end justify-center gap-1.5 w-64 h-36 bg-slate-950/40 rounded-xl border border-slate-800/60 px-4 py-2 relative overflow-hidden">
        {/* Glowing visualizer background */}
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 via-transparent to-transparent pointer-events-none" />

        {barHeights.map((height, idx) => (
          <div
            key={idx}
            style={{ height: `${height}%` }}
            className={`w-2.5 rounded-t-full transition-all duration-100 ${
              isPlaying
                ? "bg-gradient-to-t from-indigo-600 via-purple-500 to-pink-400 shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                : "bg-slate-800"
            }`}
          />
        ))}
      </div>

      {/* Retro Tape Deck detail */}
      <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-1">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-red-500 animate-pulse" : "bg-slate-700"}`} />
          <span>{isPlaying ? "REC" : "PAUSE"}</span>
        </div>
        <span>CH: L/R STEREO</span>
        <span>DOLBY B/C</span>
      </div>
    </div>
  );
}
