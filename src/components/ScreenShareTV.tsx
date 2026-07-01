import React, { useState } from "react";

interface Slide {
  id: number;
  title: string;
  category: string;
  content: React.ReactNode;
}

export default function ScreenShareTV() {
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);

  const SLIDES: Slide[] = [
    {
      id: 1,
      title: "Métricas_de_Desempenho_Total",
      category: "DASHBOARD // TELEMETRY",
      content: (
        <div className="space-y-4 pt-1 text-[10px]">
          <p className="text-slate-400">Status atual de integração de microsserviços:</p>
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-cyan-400">Gemini LLM Cognitive Service</span>
                <span className="text-slate-400">92% OK</span>
              </div>
              <div className="w-full bg-slate-950 border border-slate-850 h-2 rounded overflow-hidden">
                <div className="bg-cyan-500 h-full rounded" style={{ width: "92%" }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-pink-400">Spatial Video Link Latency</span>
                <span className="text-slate-400">24ms (NOMINAL)</span>
              </div>
              <div className="w-full bg-slate-950 border border-slate-850 h-2 rounded overflow-hidden">
                <div className="bg-pink-500 h-full rounded" style={{ width: "96%" }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-emerald-400">Web Audio Synth AudioContext</span>
                <span className="text-slate-400">100% DISPONÍVEL</span>
              </div>
              <div className="w-full bg-slate-950 border border-slate-850 h-2 rounded overflow-hidden">
                <div className="bg-emerald-500 h-full rounded" style={{ width: "100%" }} />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 2,
      title: "Arquitetura_Campus_Integrada_2.5D",
      category: "BLUEPRINT // SCHEMATICS",
      content: (
        <div className="text-[9px] text-slate-300 font-mono leading-relaxed bg-slate-950 p-2 border border-slate-850 rounded overflow-x-auto max-h-[140px]">
          <pre>{`
  +--------------------------------------------+
  |              VIRTUAL CAMPUS NET            |
  +--------------------------------------------+
         |
         +--> [🏛️ LOBBY] -------> (🎙️ Broadcast)
         |
         +--> [🤝 REUNIÃO] -----> (📺 TV Slider / Share)
         |
         +--> [🛋️ LOUNGE] ------> (🕹️ Retro Arcade)
         |
         +--> [💼 WORKSPACE] ----> (🎨 Draw Canvas)
         |
         +--> [🎯 FOCUS] --------> (🧘 Zen Fountain)
         |
         +--> [🔧 MECHANICS] ----> (⚡ LED/Arduino)
         |
         +--> [🎵 MUSIC] --------> (🎹 Audio Synth)
          `}</pre>
        </div>
      ),
    },
    {
      id: 3,
      title: "Planejamento_de_Entregas_Campus_Roadmap",
      category: "MILESTONES // RETROSPECTIVE",
      content: (
        <div className="space-y-2 text-[9px] pt-1">
          <div className="grid grid-cols-12 border-b border-slate-800 pb-1 text-slate-500 font-bold uppercase">
            <span className="col-span-6">ENTREGÁVEL / TAREFA</span>
            <span className="col-span-3 text-center">STATUS</span>
            <span className="col-span-3 text-right">METAS</span>
          </div>
          <div className="grid grid-cols-12 text-slate-300">
            <span className="col-span-6 truncate">Custom Avatar Picker Layout</span>
            <span className="col-span-3 text-center text-emerald-400 font-bold bg-emerald-950/20 border border-emerald-500/10 rounded py-0.5">ESTÁVEL</span>
            <span className="col-span-3 text-right text-slate-500">v4.02</span>
          </div>
          <div className="grid grid-cols-12 text-slate-300">
            <span className="col-span-6 truncate">Spatial Audio Call Simul</span>
            <span className="col-span-3 text-center text-cyan-400 font-bold bg-cyan-950/20 border border-cyan-500/10 rounded py-0.5">ATIVO</span>
            <span className="col-span-3 text-right text-slate-500">v4.02</span>
          </div>
          <div className="grid grid-cols-12 text-slate-300">
            <span className="col-span-6 truncate">Playable Snake Game Cabinet</span>
            <span className="col-span-3 text-center text-cyan-400 font-bold bg-cyan-950/20 border border-cyan-500/10 rounded py-0.5">ATIVO</span>
            <span className="col-span-3 text-right text-slate-500">v4.02</span>
          </div>
          <div className="grid grid-cols-12 text-slate-300 text-slate-500">
            <span className="col-span-6 truncate">Relational Database sync</span>
            <span className="col-span-3 text-center text-slate-600 font-bold bg-slate-900 border border-slate-800 rounded py-0.5">BACKLOG</span>
            <span className="col-span-3 text-right text-slate-600">v5.00</span>
          </div>
        </div>
      ),
    },
  ];

  const currentSlide = SLIDES[currentSlideIdx];

  const handleNext = () => {
    setCurrentSlideIdx((prev) => (prev + 1) % SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded p-4 flex flex-col h-full min-h-[380px] justify-between shadow-lg font-mono">
      <div className="border-b border-slate-800 pb-2 flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            📺 MEETING_SCREEN_SHARE
          </span>
          <h3 className="text-[10px] text-slate-500 uppercase mt-0.5">
            PROJECTION_DECK // SLIDE {currentSlide.id} OF {SLIDES.length}
          </h3>
        </div>
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
      </div>

      {/* Slide body */}
      <div className="flex-1 my-3 bg-slate-950 border border-slate-850 p-4 rounded flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center border-b border-slate-900 pb-1.5 mb-2">
            <span className="text-[10px] text-cyan-400 font-bold">
              {currentSlide.title}
            </span>
            <span className="text-[8px] text-slate-600 uppercase bg-slate-900 border border-slate-850 px-1 py-0.5 rounded">
              {currentSlide.category}
            </span>
          </div>
          {currentSlide.content}
        </div>

        {/* Telemetry metadata */}
        <div className="text-[8px] text-slate-600 uppercase tracking-wide border-t border-slate-900 pt-1.5 mt-2 flex justify-between">
          <span>PROJECTOR: CONNECTED</span>
          <span>DENSE_STREAM_OK</span>
        </div>
      </div>

      {/* Navigation footer */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          <button
            onClick={handlePrev}
            className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
          >
            ◀ ANTERIOR
          </button>
          <button
            onClick={handleNext}
            className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
          >
            PRÓXIMO ▶
          </button>
        </div>
        <span className="text-[8px] text-slate-500 uppercase">
          Slide Index: {currentSlideIdx}
        </span>
      </div>
    </div>
  );
}
