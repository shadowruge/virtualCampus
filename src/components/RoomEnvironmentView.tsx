import React from "react";
import { Sparkles, Terminal, Thermometer, Fan, Music, Flame, Settings, Presentation, MessageSquare } from "lucide-react";

interface RoomEnvironmentViewProps {
  roomId: string;
  roomName: string;
  roomDescription: string;
  companionName: string;
  companionAvatar: string;
  companionRole: string;
  onOpenCompanionChat: () => void;
  ledState: boolean;
  fanSpeed: "off" | "low" | "high";
  tempCelsius: number;
  isRadioPlaying: boolean;
  activeStationName?: string;
  totalPeople: number;
}

export default function RoomEnvironmentView({
  roomId,
  roomName,
  roomDescription,
  companionName,
  companionAvatar,
  companionRole,
  onOpenCompanionChat,
  ledState,
  fanSpeed,
  tempCelsius,
  isRadioPlaying,
  activeStationName,
  totalPeople,
}: RoomEnvironmentViewProps) {
  
  // Renders the specific interactive visual scenario for the current room
  const renderVisualScene = () => {
    switch (roomId) {
      case "lobby":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-amber-950/40 to-slate-950 rounded-xl overflow-hidden border border-amber-500/20 flex flex-col justify-between p-3 font-sans">
            {/* Reception Desk Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded">
                Recepção Ativa
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                COFFEE_POT_READY: OK
              </span>
            </div>

            {/* Simulated environment illustration */}
            <div className="flex-1 flex items-center justify-around relative my-2">
              {/* Counter desk */}
              <div className="w-24 h-12 bg-slate-900 border border-amber-500/30 rounded-t-lg relative flex flex-col items-center justify-center shadow-lg">
                <span className="text-xl">🛎️</span>
                <span className="text-[7px] font-mono text-amber-500 uppercase mt-1">RECEPTION</span>
                {/* Coffee mug with steam */}
                <div className="absolute -top-3 -right-2 text-xs flex flex-col items-center">
                  <span className="animate-bounce">☕</span>
                </div>
              </div>

              {/* Lobby Plant */}
              <div className="flex flex-col items-center">
                <div className="w-6 h-8 bg-amber-950/40 rounded-full border border-amber-500/10 flex items-center justify-center text-sm">
                  🪴
                </div>
                <span className="text-[8px] text-slate-500 font-mono mt-1">CAMPUS_VIBES</span>
              </div>

              {/* Holographic Welcome Board */}
              <div className="absolute -top-1 left-2 w-28 text-center bg-slate-950/90 border border-amber-500/20 rounded p-1 shadow-lg animate-pulse">
                <span className="text-[8px] font-mono text-amber-400">⚡ SEJA BEM-VINDO!</span>
              </div>
            </div>

            {/* Live moving notice ticker */}
            <div className="w-full bg-amber-950/20 border border-amber-900/30 rounded p-1 text-[9px] font-mono text-amber-300 overflow-hidden relative h-5 flex items-center">
              <span className="animate-pulse mr-2 text-amber-500">📢</span>
              <div className="whitespace-nowrap animate-marquee flex gap-4">
                <span>Clique no mapa ou use o painel lateral para se mover.</span>
                <span>Converse com {companionName} clicando no holograma dela!</span>
              </div>
            </div>
          </div>
        );

      case "meeting":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-cyan-950/40 to-slate-950 rounded-xl overflow-hidden border border-cyan-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded">
                Sala de Conferências
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                SLIDE_PROJECTOR_OFFLINE
              </span>
            </div>

            {/* Table layout */}
            <div className="flex-1 flex items-center justify-center relative my-2">
              {/* Projection Screen */}
              <div className="absolute top-0 w-32 h-14 bg-slate-950 border border-cyan-500/30 rounded flex flex-col items-center justify-center p-1 text-center shadow-inner">
                <Presentation className="w-4 h-4 text-cyan-400 animate-pulse mb-0.5" />
                <span className="text-[8px] text-cyan-300 font-mono font-bold">PROJETOR PRONTO</span>
                <span className="text-[7px] text-slate-500">Ative na aba ao lado</span>
              </div>

              {/* Round Conference Table */}
              <div className="w-36 h-10 bg-slate-900 border border-slate-800 rounded-full mt-10 relative flex items-center justify-around shadow-2xl">
                {/* Simulated Seats */}
                <span className="absolute -top-3 left-6 text-xs animate-bounce" style={{ animationDelay: '0.2s' }}>👥</span>
                <span className="absolute -bottom-3 right-6 text-xs animate-bounce" style={{ animationDelay: '0.8s' }}>👥</span>
                <span className="text-[8px] text-slate-400 font-mono">Mesa Redonda</span>
              </div>
            </div>

            {/* Context bar */}
            <div className="bg-cyan-950/20 border border-cyan-900/30 rounded p-1 text-[9px] font-mono text-cyan-300 text-center">
              📅 Pautas de hoje: debater metas semanais e alinhar design.
            </div>
          </div>
        );

      case "lounge":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-pink-950/40 to-slate-950 rounded-xl overflow-hidden border border-pink-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-pink-400 uppercase tracking-widest bg-pink-950/60 border border-pink-500/30 px-2 py-0.5 rounded">
                Social Lounge
              </span>
              <span className="text-[9px] font-mono text-pink-400/80 animate-pulse">
                🔴 CHILL_MODE_ACTIVE
              </span>
            </div>

            {/* Fireplace and couch simulation */}
            <div className="flex-1 flex items-center justify-between relative px-4 my-2">
              {/* Cozy Fireplace */}
              <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-lg relative flex flex-col items-center justify-end p-1 shadow-lg overflow-hidden">
                <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-pink-600/30 to-transparent animate-pulse" />
                <Flame className="w-6 h-6 text-pink-500 animate-bounce mb-1" />
                <span className="text-[8px] text-pink-400 font-mono uppercase tracking-widest z-10">Lareira</span>
              </div>

              {/* Sofa and lounge icons */}
              <div className="flex flex-col items-end gap-1">
                <div className="flex gap-1">
                  <span className="text-base">🛋️</span>
                  <span className="text-base">🍿</span>
                </div>
                <div className="bg-slate-950 border border-pink-500/20 rounded px-1.5 py-0.5 text-[8px] text-slate-400 text-right font-mono">
                  Sombra & Relax
                </div>
              </div>
            </div>

            {/* Context helper */}
            <div className="bg-pink-950/20 border border-pink-900/30 rounded p-1 text-[9px] font-mono text-pink-300 text-center">
              🕹️ Fliperama ativo! Venha quebrar recordes no Snake.
            </div>
          </div>
        );

      case "workspace":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-sky-950/40 to-slate-950 rounded-xl overflow-hidden border border-sky-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest bg-sky-950/60 border border-sky-500/30 px-2 py-0.5 rounded">
                Fábrica de Códigos
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                CPU_UTIL: 42%
              </span>
            </div>

            {/* Workspace monitors */}
            <div className="flex-1 flex items-center justify-around relative my-1">
              {/* Coding Screen */}
              <div className="w-24 h-16 bg-slate-950 border border-sky-500/30 rounded p-1 flex flex-col justify-between shadow-2xl">
                <div className="flex justify-between items-center border-b border-slate-800 pb-0.5 mb-1">
                  <span className="text-[7px] font-mono text-sky-400">index.tsx</span>
                  <Terminal className="w-2 h-2 text-sky-500" />
                </div>
                <div className="flex-1 font-mono text-[6px] text-sky-300 leading-tight overflow-hidden text-left space-y-0.5">
                  <p className="truncate">{"const dev = 'active';"}</p>
                  <p className="truncate">{"while (coding) {"}</p>
                  <p className="truncate">{"  deliverValue();"}</p>
                  <p className="truncate">{"}"}</p>
                </div>
                <span className="text-[6px] text-slate-500 font-mono text-right">UTF-8</span>
              </div>

              {/* Sticky Note Wall Board mockup */}
              <div className="flex flex-col items-center">
                <div className="grid grid-cols-2 gap-1 bg-slate-900 p-1 border border-slate-800 rounded">
                  <div className="w-5 h-5 bg-yellow-500/35 border border-yellow-400/50 rounded flex items-center justify-center text-[8px] animate-pulse">📌</div>
                  <div className="w-5 h-5 bg-sky-500/35 border border-sky-400/50 rounded flex items-center justify-center text-[8px]">📌</div>
                </div>
                <span className="text-[8px] text-slate-500 font-mono mt-1">Mural Adesivos</span>
              </div>
            </div>

            {/* Status bar */}
            <div className="bg-sky-950/20 border border-sky-900/30 rounded p-1 text-[9px] font-mono text-sky-300 text-center">
              💼 Ambiente ideal para colaborar e deixar recados no quadro.
            </div>
          </div>
        );

      case "focus":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-emerald-950/40 to-slate-950 rounded-xl overflow-hidden border border-emerald-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                Refúgio de Mindfulness
              </span>
              <span className="text-[9px] text-emerald-400 font-mono animate-pulse uppercase">
                🧘 Silêncio Absoluto
              </span>
            </div>

            {/* Candle and sand circles */}
            <div className="flex-1 flex items-center justify-around relative my-2">
              {/* Sand ring circles (Japanese Garden concept) */}
              <div className="w-20 h-20 rounded-full border border-dashed border-emerald-500/10 flex items-center justify-center relative">
                <div className="w-14 h-14 rounded-full border border-dashed border-emerald-500/20 flex items-center justify-center">
                  {/* Central flickering candle */}
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-sm select-none animate-pulse">🕯️</span>
                    <span className="text-[7px] text-emerald-400 font-mono mt-0.5 uppercase tracking-widest">ZEN</span>
                  </div>
                </div>
              </div>

              {/* Floating Sakura or petals */}
              <div className="flex flex-col items-center justify-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-emerald-950/60 border border-emerald-500/20 flex items-center justify-center text-sm animate-bounce">
                  🌸
                </div>
                <span className="text-[8px] text-slate-500 font-mono text-center">Flores de Cerejeira</span>
              </div>
            </div>

            {/* Ambient helper */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded p-1 text-[9px] font-mono text-emerald-300 text-center">
              🍃 Respire fundo e relaxe com Yuki.
            </div>
          </div>
        );

      case "mechanics":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-purple-950/40 to-slate-950 rounded-xl overflow-hidden border border-purple-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest bg-purple-950/60 border border-purple-500/30 px-2 py-0.5 rounded">
                Laboratório IoT & Hardware
              </span>
              <span className="text-[9px] text-slate-500 font-mono flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-purple-400" /> {tempCelsius}°C
              </span>
            </div>

            {/* IoT components with dynamic spinning speeds */}
            <div className="flex-1 flex items-center justify-around relative my-1">
              {/* Electric Workbench */}
              <div className="w-24 h-16 bg-slate-950 border border-purple-500/20 rounded p-1.5 flex flex-col justify-between relative shadow-inner">
                {/* Simulated circuits */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] bg-[size:6px_6px] opacity-40" />
                
                {/* State synchronized LED */}
                <div className="flex justify-between items-center z-10">
                  <span className="text-[7px] font-mono text-slate-400">LED_STATUS:</span>
                  <span className={`w-2 h-2 rounded-full border ${
                    ledState 
                      ? "bg-purple-500 border-purple-400 shadow-[0_0_8px_#a855f7] animate-pulse" 
                      : "bg-slate-800 border-slate-700"
                  }`} />
                </div>

                {/* State synchronized FAN */}
                <div className="flex justify-between items-center z-10 mt-1">
                  <span className="text-[7px] font-mono text-slate-400">COOLING_FAN:</span>
                  <Fan className={`w-4 h-4 text-purple-400 ${
                    fanSpeed === "high" 
                      ? "animate-spin" 
                      : fanSpeed === "low" 
                        ? "animate-spin" 
                        : "opacity-40"
                  }`} 
                  style={{ animationDuration: fanSpeed === "high" ? "0.3s" : "1.2s" }} />
                </div>

                <div className="text-[6px] font-mono text-purple-400 border-t border-purple-900/40 pt-1 z-10">
                  SPEED: {fanSpeed.toUpperCase()}
                </div>
              </div>

              {/* Gears and Robot arm */}
              <div className="flex flex-col items-center">
                <Settings className={`w-7 h-7 text-purple-500 ${fanSpeed !== "off" ? "animate-spin" : ""}`} style={{ animationDuration: fanSpeed === "high" ? "1s" : "3s" }} />
                <span className="text-[8px] text-slate-500 font-mono mt-1">Sincronia IoT</span>
              </div>
            </div>

            {/* Status label */}
            <div className="bg-purple-950/20 border border-purple-900/30 rounded p-1 text-[9px] font-mono text-purple-300 text-center">
              🔌 Ajuste a ventoinha, alterne o LED ou mude a temperatura ao lado!
            </div>
          </div>
        );

      case "music":
        return (
          <div className="relative w-full h-44 bg-gradient-to-b from-indigo-950/40 to-slate-950 rounded-xl overflow-hidden border border-indigo-500/20 flex flex-col justify-between p-3">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 rounded">
                Estúdio de Áudio
              </span>
              <span className="text-[9px] text-slate-500 font-mono flex items-center gap-1">
                <Music className="w-3 h-3 text-indigo-400" /> RADIO_STREAM
              </span>
            </div>

            {/* Vinyl and Waveforms */}
            <div className="flex-1 flex items-center justify-around relative my-1">
              {/* Spinning Vinyl */}
              <div className="flex flex-col items-center justify-center">
                <div className={`w-14 h-14 bg-black rounded-full border-4 border-slate-900 flex items-center justify-center shadow-2xl relative ${
                  isRadioPlaying ? "animate-spin" : ""
                }`} style={{ animationDuration: "3.5s" }}>
                  {/* Vinyl grooves */}
                  <div className="absolute inset-2 rounded-full border border-slate-800" />
                  <div className="absolute inset-4 rounded-full border border-slate-700" />
                  {/* Vinyl center */}
                  <div className="w-4 h-4 rounded-full bg-indigo-500 border border-slate-900 flex items-center justify-center">
                    <div className="w-1 h-1 rounded-full bg-black" />
                  </div>
                </div>
                <span className="text-[7px] text-slate-500 font-mono mt-1">VINIL_PLAYER</span>
              </div>

              {/* Dynamic Equalizer Equalizer Bar Graphics */}
              <div className="flex flex-col items-start gap-1">
                <div className="flex items-end gap-0.5 h-12 bg-slate-950 border border-indigo-500/10 p-1.5 rounded w-24 justify-center">
                  {/* Vertical animated equalizer bars */}
                  <div className={`w-1.5 bg-indigo-500 rounded-t ${isRadioPlaying ? "animate-pulse" : "h-1"}`} style={{ height: isRadioPlaying ? "75%" : "15%" }} />
                  <div className={`w-1.5 bg-indigo-400 rounded-t ${isRadioPlaying ? "animate-pulse" : "h-2"}`} style={{ height: isRadioPlaying ? "40%" : "25%", animationDelay: "0.2s" }} />
                  <div className={`w-1.5 bg-indigo-300 rounded-t ${isRadioPlaying ? "animate-pulse" : "h-1"}`} style={{ height: isRadioPlaying ? "90%" : "10%", animationDelay: "0.4s" }} />
                  <div className={`w-1.5 bg-indigo-400 rounded-t ${isRadioPlaying ? "animate-pulse" : "h-3"}`} style={{ height: isRadioPlaying ? "50%" : "30%", animationDelay: "0.6s" }} />
                  <div className={`w-1.5 bg-indigo-500 rounded-t ${isRadioPlaying ? "animate-pulse" : "h-1"}`} style={{ height: isRadioPlaying ? "80%" : "15%", animationDelay: "0.8s" }} />
                </div>
                <div className="w-24 text-center bg-slate-900 p-0.5 rounded border border-slate-800 text-[7px] font-mono text-indigo-400 truncate uppercase">
                  {isRadioPlaying ? (activeStationName || "Sintonizado") : "SISTEMA_MUTED"}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-indigo-950/20 border border-indigo-900/30 rounded p-1 text-[9px] font-mono text-indigo-300 text-center">
              🎵 Ative a rádio integrada ou jogue no sintetizador ao lado!
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full h-44 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center p-4">
            <span className="text-slate-500 text-xs font-mono">AMBIENTE_DESCONHECIDO</span>
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-full min-h-[360px] shadow-xl transition-all duration-300">
      
      {/* Upper Panel: Text and Info */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="text-3xl filter drop-shadow animate-bounce">{companionAvatar}</div>
          <div>
            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">
              Ambiente Atualizado
            </span>
            <h3 className="font-display font-bold text-sm text-slate-100 flex items-center gap-1.5">
              {roomName}
            </h3>
          </div>
        </div>
        
        <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/20 p-2.5 rounded-lg border border-slate-800/40">
          {roomDescription}
        </p>
      </div>

      {/* Dynamic Visual Environment Scene (The actual Room Environment requested by the user!) */}
      <div className="my-4">
        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider font-mono block mb-1">
          🖥️ Simulador do Local em Tempo Real
        </span>
        {renderVisualScene()}
      </div>

      {/* Holographic Companion Trigger and stats */}
      <div className="border-t border-slate-800/80 pt-3">
        <div 
          onClick={onOpenCompanionChat}
          className="flex items-center justify-between bg-slate-950/40 border border-slate-800 hover:border-indigo-500/50 p-2 rounded-xl cursor-pointer group transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30 group-hover:scale-105 transition-all">
              <span className="text-base select-none">{companionAvatar}</span>
            </div>
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">
                Falar com {companionName} 💬
              </h4>
              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider leading-tight">
                {companionRole}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/30 border border-indigo-900/30 px-1.5 py-0.5 rounded opacity-80 group-hover:opacity-100">
            CHAMAR
          </span>
        </div>

        <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 uppercase mt-2 px-1">
          <span>PRESENÇA: {totalPeople} pessoa(s)</span>
          <span className="text-emerald-500 animate-pulse">● SISTEMA_CONECTADO</span>
        </div>
      </div>
    </div>
  );
}
