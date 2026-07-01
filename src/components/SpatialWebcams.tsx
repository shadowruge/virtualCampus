import React, { useState, useEffect } from "react";
import { User } from "../types";

interface SpatialWebcamsProps {
  currentUser: User;
  peersInRoom: User[];
  currentRoomName: string;
}

export default function SpatialWebcams({
  currentUser,
  peersInRoom,
  currentRoomName,
}: SpatialWebcamsProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [micLevel, setMicLevel] = useState<number[]>(Array(5).fill(0));

  // Simulate micro levels for your camera if not muted
  useEffect(() => {
    if (isMuted) {
      setMicLevel(Array(5).fill(0));
      return;
    }

    const interval = setInterval(() => {
      setMicLevel(
        Array(5)
          .fill(0)
          .map(() => Math.floor(Math.random() * 8) + 1)
      );
    }, 150);

    return () => clearInterval(interval);
  }, [isMuted]);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded p-4 shadow-xl space-y-3 font-mono">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] font-bold text-white uppercase tracking-wider">
            Spatial_Video_Call_Engine_v1.0
          </span>
        </div>
        <span className="text-[9px] text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-1.5 py-0.5 rounded uppercase">
          Portal: #{currentRoomName.toUpperCase()}
        </span>
      </div>

      <p className="text-[9px] text-slate-500 leading-normal uppercase">
        Conexão de áudio e vídeo espacial (estilo Gather.town). Aproxime-se dos avatares para conectá-los ao canal de áudio e vídeo em tempo real.
      </p>

      {/* Grid of cams */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
        
        {/* Your Webcam box */}
        <div className="relative bg-slate-950 border border-slate-800 rounded overflow-hidden aspect-video flex flex-col justify-between p-2 shadow-inner group">
          {/* Simulated webcam static/flicker effect */}
          {!isCamOff && (
            <div className="absolute inset-0 bg-cyan-950/10 pointer-events-none opacity-40 mix-blend-color-dodge">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] animate-pulse" />
            </div>
          )}

          {/* Header row */}
          <div className="flex justify-between items-center z-10">
            <span className="bg-slate-900/90 text-cyan-400 text-[8px] font-bold px-1 py-0.5 rounded border border-cyan-500/10 uppercase">
              YOU
            </span>
            <div className="flex gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isMuted ? "bg-rose-500" : "bg-emerald-500 animate-pulse"} shadow-sm`} />
            </div>
          </div>

          {/* Avatar core display */}
          <div className="flex flex-col items-center justify-center flex-1 my-1 z-10">
            {isCamOff ? (
              <span className="text-xl opacity-20 filter grayscale">📷</span>
            ) : (
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xl shadow-lg border border-white/10 ${currentUser.color} animate-pulse`}>
                {currentUser.avatar}
              </div>
            )}
            <span className="text-[9px] text-slate-300 font-sans font-bold mt-1 max-w-[80px] truncate">
              {currentUser.name}
            </span>
          </div>

          {/* Controls & Mic Indicator */}
          <div className="flex items-center justify-between z-10 pt-1 border-t border-slate-900">
            {/* Mic visual equalizer bar */}
            <div className="flex gap-0.5 items-end h-2.5">
              {micLevel.map((lvl, idx) => (
                <div
                  key={idx}
                  style={{ height: `${lvl * 12}%` }}
                  className={`w-0.5 rounded-t-full transition-all duration-100 ${
                    isMuted ? "bg-slate-800" : "bg-cyan-400"
                  }`}
                />
              ))}
            </div>

            {/* Quick Mute buttons */}
            <div className="flex gap-1">
              <button
                id="camToggleMute"
                onClick={() => setIsMuted(!isMuted)}
                className={`w-4 h-4 rounded flex items-center justify-center text-[8px] border transition-colors cursor-pointer ${
                  isMuted 
                    ? "bg-rose-950 border-rose-500/40 text-rose-300" 
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
                title={isMuted ? "Unmute Mic" : "Mute Mic"}
              >
                {isMuted ? "🔇" : "🎤"}
              </button>
              <button
                id="camToggleVideo"
                onClick={() => setIsCamOff(!isCamOff)}
                className={`w-4 h-4 rounded flex items-center justify-center text-[8px] border transition-colors cursor-pointer ${
                  isCamOff 
                    ? "bg-rose-950 border-rose-500/40 text-rose-300" 
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
                title={isCamOff ? "Turn Cam On" : "Turn Cam Off"}
              >
                {isCamOff ? "❌" : "📹"}
              </button>
            </div>
          </div>
        </div>

        {/* Peers Webcam boxes */}
        {peersInRoom.map((peer) => {
          // Simulate peer mic levels
          const peerTalking = Math.random() < 0.3;
          const peerMicLevel = peerTalking
            ? Array(5).fill(0).map(() => Math.floor(Math.random() * 8) + 1)
            : Array(5).fill(1);

          return (
            <div
              key={peer.id}
              className="relative bg-slate-950 border border-slate-800 rounded overflow-hidden aspect-video flex flex-col justify-between p-2 shadow-inner group animate-fade-in"
            >
              {/* Webcam scanlines */}
              <div className="absolute inset-0 bg-slate-900/10 pointer-events-none opacity-20">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] animate-pulse" />
              </div>

              {/* Header row */}
              <div className="flex justify-between items-center z-10">
                <span className="bg-slate-900/90 text-slate-400 text-[8px] font-bold px-1 py-0.5 rounded border border-slate-800 uppercase">
                  PEER
                </span>
                <span className="flex items-center gap-1 text-[8px] text-emerald-400 uppercase font-mono font-bold tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  LIVE
                </span>
              </div>

              {/* Avatar display */}
              <div className="flex flex-col items-center justify-center flex-1 my-1 z-10">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xl shadow-lg border border-white/10 ${peer.color} hover:scale-105 transition-transform`}>
                  {peer.avatar}
                </div>
                <span className="text-[9px] text-slate-300 font-sans font-bold mt-1 max-w-[80px] truncate">
                  {peer.name.split(" ")[0]}
                </span>
              </div>

              {/* Status and Audio Feedback */}
              <div className="flex items-center justify-between z-10 pt-1 border-t border-slate-900">
                <div className="flex gap-0.5 items-end h-2.5">
                  {peerMicLevel.map((lvl, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${lvl * 12}%` }}
                      className={`w-0.5 rounded-t-full transition-all duration-100 ${
                        peerTalking ? "bg-emerald-400" : "bg-slate-800"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[7px] text-slate-500 font-mono tracking-wide uppercase">
                  {peerTalking ? "TALKING_ON" : "STABLE_LINK"}
                </span>
              </div>
            </div>
          );
        })}

        {/* Empty cells info */}
        {peersInRoom.length === 0 && (
          <div className="col-span-1 sm:col-span-2 md:col-span-3 border border-dashed border-slate-800 rounded flex flex-col items-center justify-center p-3 text-center aspect-video sm:aspect-auto">
            <span className="text-base animate-pulse">📡</span>
            <span className="text-[8px] text-slate-500 font-bold uppercase mt-1 tracking-widest font-mono">
              Procurando Peers...
            </span>
            <span className="text-[8px] text-slate-600 font-mono uppercase mt-0.5 max-w-[200px] leading-snug">
              Nenhum colega nesta sala. Vá para onde outros estão para conectarem canais de voz/vídeo!
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
