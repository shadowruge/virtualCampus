import React, { useRef } from "react";
import { motion } from "motion/react";
import { ArrowLeft, DoorOpen, Home, HelpCircle, Layers } from "lucide-react";
import { Room, User } from "../types";
import { ROOMS } from "../data";

export interface InteractiveProp {
  id: string;
  roomId: string;
  name: string;
  icon: string;
  x: number; // visual coordinates on map floor
  y: number;
  description: string;
  actionText: string;
}

export const INTERACTIVE_PROPS: InteractiveProp[] = [
  { id: "podium", roomId: "lobby", name: "Pódio de Transmissão", icon: "🎙️", x: 21, y: 28, description: "Mande um anúncio em tempo real!", actionText: "BROADCAST" },
  { id: "screen_share", roomId: "meeting", name: "Projetor de Slides", icon: "📺", x: 53, y: 14, description: "Apresente gráficos e relatórios.", actionText: "SLIDE SHARE" },
  { id: "whiteboard", roomId: "workspace", name: "Lousa de Desenho", icon: "🎨", x: 32, y: 62, description: "Desenhe livremente com o time.", actionText: "WHITEBOARD" },
  { id: "arcade", roomId: "lounge", name: "Fliperama Retro", icon: "🕹️", x: 78, y: 28, description: "Jogue o clássico Snake do Campus!", actionText: "PLAY SNAKE" },
  { id: "zen_fountain", roomId: "focus", name: "Fonte Zen", icon: "⛲", x: 68, y: 51, description: "Sons e relaxamento mindfulness.", actionText: "MEDITAR" },
  { id: "iot_board", roomId: "mechanics", name: "Bancada Integrada", icon: "🔌", x: 12, y: 48, description: "Controle sensores e LEDs Virtuais.", actionText: "SENSORS" },
  { id: "dj_deck", roomId: "music", name: "Pickups de DJ", icon: "🎹", x: 88, y: 48, description: "Toque o sintetizador ou loops.", actionText: "SYNTH" },
];

// Room-specific detailed interior props
export interface InteriorProp {
  id: string;
  name: string;
  icon: string;
  x: number; // coordinate percentage within the room interior (0-100)
  y: number;
  actionText: string;
  description: string;
}

export const ROOM_INTERIOR_PROPS: Record<string, InteriorProp[]> = {
  lobby: [
    { id: "podium", name: "Pódio de Transmissão", icon: "🎙️", x: 30, y: 35, actionText: "BROADCAST", description: "Mande um anúncio em tempo real!" },
    { id: "lobby_coffee", name: "Cafeteira do Campus", icon: "☕", x: 50, y: 25, actionText: "PASSAR CAFÉ", description: "Pegue uma xícara de café virtual quentinho." },
    { id: "lobby_desk", name: "Sininho de Recepção", icon: "🛎️", x: 70, y: 35, actionText: "TOCAR SININHO", description: "Anuncie sua chegada com um som!" }
  ],
  meeting: [
    { id: "screen_share", name: "Projetor de Slides", icon: "📺", x: 50, y: 25, actionText: "SLIDE SHARE", description: "Apresente gráficos e relatórios." },
    { id: "meeting_table", name: "Mesa de Reunião", icon: "🤝", x: 50, y: 55, actionText: "REUNIR", description: "Sente-se para alinhar pautas com o time." }
  ],
  lounge: [
    { id: "arcade", name: "Fliperama Retro", icon: "🕹️", x: 25, y: 35, actionText: "PLAY SNAKE", description: "Jogue o clássico Snake do Campus!" },
    { id: "lounge_fireplace", name: "Lareira Acolhedora", icon: "🔥", x: 50, y: 25, actionText: "AQUECER", description: "Aqueça-se com o estalar do fogo virtual." },
    { id: "lounge_sofa", name: "Sofá Confortável", icon: "🛋️", x: 75, y: 45, actionText: "SENTAR", description: "Sente-se e relaxe com os amigos." }
  ],
  workspace: [
    { id: "whiteboard", name: "Lousa de Desenho", icon: "🎨", x: 30, y: 35, actionText: "WHITEBOARD", description: "Desenhe livremente com o time." },
    { id: "workspace_notes", name: "Mural de Post-its", icon: "📌", x: 50, y: 25, actionText: "VER MURAL", description: "Confira recados adesivos da equipe." },
    { id: "workspace_pc", name: "Estação Dev", icon: "💻", x: 70, y: 45, actionText: "CODIFICAR", description: "Inicie um ciclo ágil de código." }
  ],
  focus: [
    { id: "zen_fountain", name: "Fonte Zen", icon: "⛲", x: 50, y: 30, actionText: "MEDITAR", description: "Sons e relaxamento mindfulness." },
    { id: "focus_sakura", name: "Sakura Gigante", icon: "🌸", x: 25, y: 45, actionText: "CONTEMPLAR", description: "Aprecie as pétalas de cerejeira." },
    { id: "focus_tatami", name: "Almofada de Meditação", icon: "🧘", x: 75, y: 50, actionText: "RESPIRAR", description: "Inicie o balão de respiração guiada." }
  ],
  mechanics: [
    { id: "iot_board", name: "Bancada Integrada", icon: "🔌", x: 50, y: 30, actionText: "SENSORS", description: "Controle sensores e LEDs Virtuais." },
    { id: "mechanics_tools", name: "Painel de Ferramentas", icon: "🔧", x: 25, y: 45, actionText: "INVENTAR", description: "Utilize peças virtuais para criar IoT." },
    { id: "mechanics_arm", name: "Braço Robótico", icon: "🤖", x: 75, y: 45, actionText: "OPERAR ARMARIO", description: "Controle as garras robóticas." }
  ],
  music: [
    { id: "dj_deck", name: "Pickups de DJ", icon: "🎹", x: 50, y: 30, actionText: "SYNTH", description: "Toque o sintetizador ou loops." },
    { id: "music_vinyl", name: "Toca-Discos Vintage", icon: "📀", x: 25, y: 45, actionText: "GIRAR VINIL", description: "Sintonize um disco clássico." },
    { id: "music_speakers", name: "Super Caixas Acústicas", icon: "🔊", x: 75, y: 45, actionText: "EQUALIZAR", description: "Aumente e curta os graves." }
  ]
};

interface CampusMapProps {
  rooms: Room[];
  currentUser: User;
  peers: User[];
  queue: string[];
  onRoomSelect: (roomId: string) => void;
  onMapClick: (x: number, y: number) => void;
  onCompanionClick: (room: Room) => void;
  onPeerClick: (peer: User) => void;
  onPropClick?: (propId: string) => void;
}

export default function CampusMap({
  rooms,
  currentUser,
  peers,
  queue,
  onRoomSelect,
  onMapClick,
  onCompanionClick,
  onPeerClick,
  onPropClick,
}: CampusMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  const isInsideRoom = currentUser.room && currentUser.room !== "campus";
  const activeRoom = rooms.find((r) => r.id === currentUser.room);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Avoid clicking the map if clicking on an interactive button, room, peer, companion, or prop
    const target = e.target as HTMLElement;
    if (
      target.closest("button") || 
      target.closest(".interactive-node") ||
      target.closest(".interactive-companion") ||
      target.closest(".interactive-peer") ||
      target.closest(".interactive-prop") ||
      target.closest(".exit-door-node")
    ) {
      return;
    }

    if (mapRef.current) {
      const rect = mapRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      // Calculate percentages
      const pctX = Math.round((clickX / rect.width) * 100);
      const pctY = Math.round((clickY / rect.height) * 100);

      // Clamp values
      const clampedX = Math.max(5, Math.min(95, pctX));
      const clampedY = Math.max(10, Math.min(90, pctY));

      onMapClick(clampedX, clampedY);
    }
  };

  // Check if user is near a general map prop
  const isUserNearProp = (prop: { x: number; y: number }) => {
    const dist = Math.sqrt(Math.pow(currentUser.x - prop.x, 2) + Math.pow(currentUser.y - prop.y, 2));
    return dist < 8; // Proximity threshold
  };

  // Convert global peer coordinate into deterministic relative room interior coordinates
  const getMappedPeerInteriorCoords = (peer: User, room: Room) => {
    // Distance from the original room node center
    const dx = peer.x - room.x;
    const dy = peer.y - room.y;
    
    // Scale up the difference so they wander in a wider interior space centered at 50%
    const ix = Math.max(15, Math.min(85, 50 + dx * 5.5));
    const iy = Math.max(20, Math.min(80, 50 + dy * 5.5));
    return { x: ix, y: iy };
  };

  // If inside a room, render the room-specific interior playground
  if (isInsideRoom && activeRoom) {
    const interiorProps = ROOM_INTERIOR_PROPS[activeRoom.id] || [];
    const peersInThisRoom = peers.filter((p) => p.room === activeRoom.id && (!queue || !queue.includes(p.id)));

    // Theme values for rendering room style
    let interiorBg = "bg-slate-950/90";
    let themeColorClass = "text-cyan-400";
    let accentBorderClass = "border-cyan-500/20";
    let floorGridColor = "rgba(6, 182, 212, 0.04)";
    let exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(6,182,212,0.1)]";

    if (activeRoom.id === "lobby") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-amber-950/20";
      themeColorClass = "text-amber-400";
      accentBorderClass = "border-amber-500/30";
      floorGridColor = "rgba(245, 158, 11, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(245,158,11,0.08)]";
    } else if (activeRoom.id === "meeting") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-cyan-950/20";
      themeColorClass = "text-cyan-400";
      accentBorderClass = "border-cyan-500/30";
      floorGridColor = "rgba(6, 182, 212, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(6,182,212,0.08)]";
    } else if (activeRoom.id === "lounge") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-pink-950/20";
      themeColorClass = "text-pink-400";
      accentBorderClass = "border-pink-500/30";
      floorGridColor = "rgba(236, 72, 153, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(236,72,153,0.08)]";
    } else if (activeRoom.id === "workspace") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-sky-950/20";
      themeColorClass = "text-sky-400";
      accentBorderClass = "border-sky-500/30";
      floorGridColor = "rgba(14, 165, 233, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(14,165,233,0.08)]";
    } else if (activeRoom.id === "focus") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950/20";
      themeColorClass = "text-emerald-400";
      accentBorderClass = "border-emerald-500/30";
      floorGridColor = "rgba(16, 185, 129, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(16,185,129,0.08)]";
    } else if (activeRoom.id === "mechanics") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-purple-950/20";
      themeColorClass = "text-purple-400";
      accentBorderClass = "border-purple-500/30";
      floorGridColor = "rgba(168, 85, 247, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(168,85,247,0.08)]";
    } else if (activeRoom.id === "music") {
      interiorBg = "bg-gradient-to-b from-slate-900 via-slate-950 to-indigo-950/20";
      themeColorClass = "text-indigo-400";
      accentBorderClass = "border-indigo-500/30";
      floorGridColor = "rgba(99, 102, 241, 0.04)";
      exitLightGlow = "shadow-[inset_0_-20px_50px_rgba(99,102,241,0.08)]";
    }

    return (
      <div 
        ref={mapRef}
        onClick={handleMapClick}
        className={`relative w-full h-[550px] md:h-[600px] border border-slate-800 rounded-2xl overflow-hidden cursor-crosshair select-none group flex flex-col justify-between p-4 transition-all duration-500 ${interiorBg}`}
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, ${floorGridColor} 1.5px, transparent 0),
            linear-gradient(${floorGridColor} 1px, transparent 0),
            linear-gradient(90deg, ${floorGridColor} 1px, transparent 0)
          `,
          backgroundSize: "32px 32px, 32px 32px, 32px 32px",
        }}
      >
        {/* Floating background decorative particles */}
        {activeRoom.id === "focus" && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={`petal-${i}`}
                initial={{ y: -20, x: Math.random() * 400, opacity: 0, rotate: 0 }}
                animate={{ 
                  y: 650, 
                  x: `calc(100% - ${Math.random() * 200 + (i * 80)}px)`, 
                  opacity: [0, 0.7, 0.7, 0], 
                  rotate: 360 
                }}
                transition={{ 
                  duration: 8 + i * 2, 
                  repeat: Infinity, 
                  ease: "linear",
                  delay: i * 1.5 
                }}
                className="absolute text-pink-400/50 text-xs"
              >
                🌸
              </motion.div>
            ))}
          </div>
        )}

        {activeRoom.id === "lounge" && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={`ember-${i}`}
                initial={{ y: 240, x: 260 + i * 10, opacity: 0, scale: 0.5 }}
                animate={{ 
                  y: 120, 
                  x: 240 + i * 12 + (Math.sin(i) * 30), 
                  opacity: [0, 0.8, 0], 
                  scale: [0.5, 1.2, 0.2] 
                }}
                transition={{ 
                  duration: 3 + i, 
                  repeat: Infinity, 
                  ease: "easeOut",
                  delay: i * 0.8 
                }}
                className="absolute text-pink-500/40 text-xs font-bold"
              >
                🔥
              </motion.div>
            ))}
          </div>
        )}

        {/* Interior LED strip ambient light */}
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-${themeColorClass.split("-")[1]}-500/50 to-transparent pointer-events-none blur-[1px]`} />
        <div className="absolute inset-0 pointer-events-none border border-slate-800/40 rounded-2xl" />

        {/* Upper HUD Navigation Info */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-25 pointer-events-none">
          <div className="bg-slate-950/90 backdrop-blur-md border border-slate-800/80 px-3 py-1.5 rounded-xl flex items-center gap-2.5 shadow-xl">
            <span className="text-xl filter drop-shadow">{activeRoom.icon}</span>
            <div className="text-left flex flex-col">
              <span className={`text-[10px] font-extrabold uppercase tracking-widest font-mono ${themeColorClass}`}>
                Interior do Ambiente
              </span>
              <span className="text-xs font-bold text-slate-100">
                {activeRoom.name}
              </span>
            </div>
          </div>

          <button
            onClick={() => onRoomSelect("campus")}
            className="pointer-events-auto bg-slate-900/90 hover:bg-rose-950/30 border border-slate-800 hover:border-rose-500/50 px-3 py-1.5 rounded-xl text-slate-300 hover:text-rose-400 font-mono text-[10px] font-bold flex items-center gap-1.5 shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            🚪 SAIR PARA O CAMPUS
          </button>
        </div>

        {/* Main Floor Visual Area (Enclosing Walls Illustration) */}
        <div className="absolute inset-x-12 top-20 bottom-16 bg-slate-900/10 border border-dashed border-slate-800/30 rounded-3xl pointer-events-none" />

        {/* Door Mat exit trigger at bottom center */}
        <div 
          onClick={() => onRoomSelect("campus")}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 exit-door-node w-36 h-8 bg-slate-950/80 border border-dashed border-rose-500/30 hover:border-rose-400 rounded-xl flex items-center justify-center gap-1 cursor-pointer hover:bg-rose-950/20 shadow-lg group transition-all z-20"
        >
          <span className="text-xs group-hover:animate-pulse">🚪</span>
          <span className="text-[8px] font-mono font-bold text-rose-400 group-hover:text-rose-300 uppercase tracking-widest">Porta de Saída</span>
        </div>

        {/* AI Companion - Custom desk at the top center of the room */}
        <div
          onClick={() => onCompanionClick(activeRoom)}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 interactive-companion flex flex-col items-center cursor-pointer z-20 hover:scale-105 group/comp-desk"
        >
          <div className="bg-slate-950/95 border border-slate-800 rounded-xl px-3 py-1 shadow-2xl flex items-center gap-2 mb-1.5 group-hover/comp-desk:border-indigo-500/60 transition-all">
            <span className="text-xs filter drop-shadow animate-bounce select-none">{activeRoom.companionAvatar}</span>
            <div className="text-left font-mono text-[8px]">
              <div className="font-bold text-slate-100">{activeRoom.companionName} 🟢</div>
              <div className="text-slate-500 text-[6px] uppercase tracking-wider">{activeRoom.companionRole}</div>
            </div>
          </div>
          <div className="w-14 h-4 bg-indigo-950/30 border border-indigo-500/20 rounded-full flex items-center justify-center relative shadow-inner">
            <div className="absolute -top-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[6px] font-mono text-indigo-400/80 uppercase">HOLO_DESK</span>
          </div>
        </div>

        {/* Render Interior Props (Specific desk/tables/devices for this room) */}
        {interiorProps.map((prop) => {
          const near = isUserNearProp(prop);
          return (
            <div
              id={`interior-prop-${prop.id}`}
              key={prop.id}
              style={{ left: `${prop.x}%`, top: `${prop.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 interactive-prop animate-fade-in"
            >
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  if (onPropClick) onPropClick(prop.id);
                }}
                className={`w-9 h-9 rounded-xl border bg-slate-950 flex flex-col items-center justify-center text-lg shadow-xl cursor-pointer transition-all ${
                  near
                    ? `border-${themeColorClass.split("-")[1]}-400 bg-${themeColorClass.split("-")[1]}-950/80 scale-110 shadow-[0_0_15px_rgba(6,182,212,0.4)]`
                    : "border-slate-800 hover:border-slate-600 hover:scale-105"
                }`}
                title={`${prop.name}: ${prop.description}`}
              >
                <span>{prop.icon}</span>
                {near && (
                  <span className={`absolute -top-1 -right-1 w-2 h-2 rounded-full bg-${themeColorClass.split("-")[1]}-400 animate-ping`} />
                )}
              </div>

              {/* Float action text prompt */}
              {near && (
                <div className={`absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-slate-950/95 border border-${themeColorClass.split("-")[1]}-500/50 ${themeColorClass} text-[7px] font-mono font-bold px-1.5 py-0.5 rounded whitespace-nowrap uppercase tracking-widest shadow-2xl animate-pulse pointer-events-none z-30`}>
                  CLIQUE PARA [ {prop.actionText} ]
                </div>
              )}
            </div>
          );
        })}

        {/* Render peers in this same room */}
        {peersInThisRoom.map((peer) => {
          // Map their position to the room interior deterministically
          const relativePos = getMappedPeerInteriorCoords(peer, activeRoom);

          return (
            <motion.div
              id={`peer-avatar-${peer.id}`}
              key={peer.id}
              animate={{ left: `${relativePos.x}%`, top: `${relativePos.y}%` }}
              transition={{ type: "spring", stiffness: 85, damping: 15 }}
              onClick={(e) => {
                e.stopPropagation();
                onPeerClick(peer);
              }}
              className="absolute interactive-peer z-25 cursor-pointer -translate-x-1/2 -translate-y-1/2 group/peer flex flex-col items-center"
            >
              <div className="relative flex flex-col items-center">
                <div className="absolute bottom-full mb-1 bg-slate-950/95 border border-slate-800/85 text-slate-200 text-[8px] font-bold px-1.5 py-0.5 rounded shadow-lg pointer-events-none whitespace-nowrap opacity-85 group-hover/peer:opacity-100 transition-opacity flex items-center gap-1 font-mono">
                  <span>{peer.name}</span>
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center text-base shadow-xl hover:border-indigo-400 hover:scale-110 active:scale-95 transition-all">
                  {peer.avatar}
                </div>

                <span className="absolute bottom-0 w-7 h-1 bg-slate-400/20 rounded-full blur-[1px]" />
              </div>
            </motion.div>
          );
        })}

        {/* Render Current User Avatar inside Room */}
        {!queue.includes(currentUser.id) && (() => {
          const userX = currentUser.x;
          const userY = currentUser.y;

          return (
            <motion.div
              id="currentUserAvatar"
              animate={{ left: `${userX}%`, top: `${userY}%` }}
              transition={{ type: "spring", stiffness: 95, damping: 14 }}
              className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <div className="relative flex flex-col items-center">
                <div className={`absolute bottom-full mb-1.5 bg-${themeColorClass.split("-")[1]}-600 border border-${themeColorClass.split("-")[1]}-400 text-slate-950 text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-[0_0_12px_rgba(6,182,212,0.4)] whitespace-nowrap animate-bounce font-mono uppercase flex items-center gap-1`}>
                  VOCÊ ({activeRoom.name}){currentUser.activity ? ` | ${currentUser.activity}` : ""}
                </div>

                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg shadow-2xl border-2 border-white/25 ring-4 ring-${themeColorClass.split("-")[1]}-500/20 ${currentUser.color}`}>
                  {currentUser.avatar}
                </div>

                <span className={`absolute -bottom-1.5 w-6 h-2 bg-${themeColorClass.split("-")[1]}-500/50 rounded-full blur-[2px]`} />
              </div>
            </motion.div>
          );
        })()}

        {/* Bottom Bar: Coordinates */}
        <div className="absolute bottom-4 left-4 font-mono text-[8px] text-slate-500 select-none pointer-events-none">
          LOCAL_X: {currentUser.x}% // LOCAL_Y: {currentUser.y}%
        </div>
      </div>
    );
  }

  // --- OUTSIDE VIEW (CAMPUS OVERVIEW BLUEPRINT) ---
  const handleOutsideMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    handleMapClick(e);
  };

  return (
    <div 
      ref={mapRef}
      onClick={handleOutsideMapClick}
      className="relative w-full h-[550px] md:h-[600px] bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden cursor-crosshair select-none group"
      style={{
        backgroundImage: `
          radial-gradient(circle at 1px 1px, rgba(6, 182, 212, 0.08) 1px, transparent 0),
          linear-gradient(rgba(6, 182, 212, 0.02) 1px, transparent 0),
          linear-gradient(90deg, rgba(6, 182, 212, 0.02) 1px, transparent 0)
        `,
        backgroundSize: "20px 20px, 20px 20px, 20px 20px",
      }}
    >
      {/* Decorative Blueprint Coordinates */}
      <div className="absolute top-4 left-4 font-mono text-[9px] text-slate-500 flex gap-4 pointer-events-none uppercase tracking-wider">
        <span>GRID: 32x32_DENSE</span>
        <span>STATUS: ACTIVE_NOMINAL</span>
        <span>LATENCY: 24ms</span>
      </div>
      <div className="absolute bottom-4 right-4 font-mono text-[9px] text-slate-500 pointer-events-none uppercase tracking-wider">
        MAP_COORDINATOR_V4.02 // CORE_NODE_OK
      </div>

      {/* Grid Border Accent */}
      <div className="absolute inset-0 border border-cyan-500/10 pointer-events-none" />

      {/* Carpet zones for rooms */}
      {rooms.map((room) => {
        let colorClass = "from-cyan-500/5 border-cyan-500/10 text-cyan-400/20";
        if (room.id === "lobby") colorClass = "from-amber-500/5 border-amber-500/10 text-amber-400/20";
        if (room.id === "meeting") colorClass = "from-cyan-500/5 border-cyan-500/10 text-cyan-400/20";
        if (room.id === "lounge") colorClass = "from-pink-500/5 border-pink-500/10 text-pink-400/20";
        if (room.id === "workspace") colorClass = "from-sky-500/5 border-sky-500/10 text-sky-400/20";
        if (room.id === "focus") colorClass = "from-emerald-500/5 border-emerald-500/10 text-emerald-400/20";
        if (room.id === "mechanics") colorClass = "from-purple-500/5 border-purple-500/10 text-purple-400/20";
        if (room.id === "music") colorClass = "from-indigo-500/5 border-indigo-500/10 text-indigo-400/20";

        const isUserHere = currentUser.room === room.id;

        return (
          <div
            key={`carpet-${room.id}`}
            style={{ left: `${room.x}%`, top: `${room.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-48 h-28 bg-gradient-to-b ${colorClass} rounded-3xl border border-dashed pointer-events-none flex items-end justify-center pb-1 transition-all duration-500 ${
              isUserHere ? "scale-105 border-opacity-60 bg-opacity-10" : "scale-100 opacity-60"
            }`}
          >
            <span className="text-[7px] font-mono tracking-widest uppercase font-extrabold select-none opacity-40">
              {room.id}_zone
            </span>
          </div>
        );
      })}

      {/* Render Rooms Box Blocks */}
      {rooms.map((room) => {
        const activePeersInRoom = peers.filter((p) => p.room === room.id);
        const isUserHere = currentUser.room === room.id;
        const totalPeople = activePeersInRoom.length + (isUserHere ? 1 : 0);

        return (
          <div
            id={`room-node-${room.id}`}
            key={room.id}
            style={{ left: `${room.x}%`, top: `${room.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 interactive-node z-10"
          >
            <div className="relative group">
              <div
                onClick={() => onRoomSelect(room.id)}
                className={`w-32 md:w-36 h-20 p-2.5 rounded-2xl border flex flex-col justify-between transition-all duration-300 cursor-pointer shadow-2xl hover:scale-105 active:scale-95 ${
                  isUserHere 
                    ? "border-cyan-400 bg-cyan-950/40 ring-1 ring-cyan-400/30 shadow-[0_0_20px_rgba(6,182,212,0.4)] text-cyan-300 font-bold" 
                    : "bg-slate-900/95 backdrop-blur-md border-slate-800/80 hover:border-slate-700 hover:bg-slate-900 text-slate-200 hover:shadow-cyan-950/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm filter drop-shadow">{room.icon}</span>
                  {totalPeople > 0 && (
                    <span className="flex items-center gap-0.5 bg-slate-950/90 border border-cyan-500/30 text-cyan-400 text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono">
                      <span className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
                      {totalPeople}
                    </span>
                  )}
                </div>
                
                <div className="text-[10px] font-extrabold tracking-tight leading-snug mt-0.5">
                  {room.name}
                </div>
                
                <div className="text-[7px] font-mono text-slate-500 flex justify-between uppercase tracking-wider border-t border-slate-800/40 pt-1 mt-0.5">
                  <span>ENTRAR ➜</span>
                  <span className="text-[7px] text-cyan-500/80 group-hover:text-cyan-400">X:{room.x} Y:{room.y}</span>
                </div>
              </div>

              {/* AI Companion icon next to the room node */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onCompanionClick(room);
                }}
                className="absolute -top-3.5 -right-3.5 interactive-companion flex flex-col items-center bg-slate-950 border border-cyan-500/40 hover:border-cyan-400 rounded-full p-1 cursor-pointer shadow-[0_0_10px_rgba(6,182,212,0.3)] hover:scale-110 active:scale-95 transition-all z-20"
                title={`Assistente ${room.companionName}: ${room.companionRole}`}
              >
                <div className="relative w-5 h-5 flex items-center justify-center">
                  <span className="text-xs select-none">{room.companionAvatar}</span>
                  <span className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Render Interactive Props outside on floor */}
      {INTERACTIVE_PROPS.map((prop) => {
        const near = isUserNearProp(prop);
        return (
          <div
            id={`prop-node-${prop.id}`}
            key={prop.id}
            style={{ left: `${prop.x}%`, top: `${prop.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 interactive-prop animate-fade-in"
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (onPropClick) onPropClick(prop.id);
              }}
              className={`w-8 h-8 rounded-full border bg-slate-950 flex items-center justify-center text-sm shadow-lg cursor-pointer transition-all ${
                near
                  ? "border-cyan-400 bg-cyan-950/80 scale-110 shadow-[0_0_15px_rgba(6,182,212,0.6)]"
                  : "border-slate-800 hover:border-slate-600 hover:scale-105"
              }`}
              title={`${prop.name}: ${prop.description}`}
            >
              {prop.icon}
              {near && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              )}
            </div>

            {near && (
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-950/95 border border-cyan-500/50 text-cyan-400 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded whitespace-nowrap uppercase tracking-widest shadow-xl animate-pulse pointer-events-none z-30">
                CLIQUE PARA [ {prop.actionText} ]
              </div>
            )}
          </div>
        );
      })}

      {/* Fila de espera Visual HUD */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[90%] md:w-[480px] bg-slate-950/90 border border-amber-500/35 rounded-2xl p-2.5 flex items-center justify-between shadow-[0_0_25px_rgba(245,158,11,0.15)] backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <span className="text-base animate-pulse">🎫</span>
          <div className="text-left">
            <div className="text-[9px] font-extrabold text-amber-400 uppercase tracking-wider font-mono flex items-center gap-1">
              Fila de Espera Virtual
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            </div>
            <div className="text-[7px] text-slate-400 font-mono">Organize o fluxo ou tire dúvidas com os IAs</div>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5 pr-1">
          {[0, 1, 2, 3, 4].map((i) => {
            const userIdInSlot = queue && queue[i];
            const isSelf = userIdInSlot === currentUser.id;
            const userObj = isSelf ? currentUser : peers.find((p) => p.id === userIdInSlot);

            return (
              <div
                key={`slot-${i}`}
                className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  userIdInSlot
                    ? "border-amber-400/80 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                    : "border-slate-800/80 border-dashed bg-slate-900/30 text-slate-600"
                }`}
              >
                <span className="text-[7px] font-mono absolute top-0.5 left-1 text-slate-500 font-extrabold select-none">
                  #{i + 1}
                </span>
                {userObj ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isSelf) {
                        onPeerClick(userObj);
                      }
                    }}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-sm ${userObj.color} border border-white/20 shadow-md hover:scale-110 transition-transform duration-200 group/queue-item relative cursor-pointer`}
                  >
                    {userObj.avatar}
                    <div className="absolute bottom-full mb-2 bg-slate-950/95 border border-slate-800 text-slate-200 text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover/queue-item:opacity-100 transition-opacity z-50 font-mono">
                      {userObj.name} {isSelf && " (Você)"}
                    </div>
                  </button>
                ) : (
                  <span className="text-[10px] opacity-30 select-none mt-2">👣</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Render Peer Avatars on Corridors */}
      {peers
        .filter((peer) => (!queue || !queue.includes(peer.id)) && peer.room === "campus")
        .map((peer) => {
          return (
            <motion.div
              id={`peer-avatar-${peer.id}`}
              key={peer.id}
              animate={{ left: `${peer.x}%`, top: `${peer.y}%` }}
              transition={{ type: "spring", stiffness: 85, damping: 15 }}
              onClick={(e) => {
                e.stopPropagation();
                onPeerClick(peer);
              }}
              className="absolute interactive-peer z-25 cursor-pointer -translate-x-1/2 -translate-y-1/2 group/peer flex flex-col items-center"
            >
              <div className="relative flex flex-col items-center">
                <div className="absolute bottom-full mb-1 bg-slate-950/95 border border-slate-800/85 text-slate-200 text-[9px] font-bold px-1.5 py-0.5 rounded-lg shadow-lg pointer-events-none whitespace-nowrap opacity-85 group-hover/peer:opacity-100 transition-opacity flex items-center gap-1 font-mono">
                  <span>{peer.name}</span>
                </div>

                <div className="w-9 h-9 rounded-full bg-slate-900 border-2 border-slate-700/85 flex items-center justify-center text-lg shadow-xl hover:border-indigo-400 hover:scale-110 active:scale-95 transition-all">
                  {peer.avatar}
                </div>

                <span className="absolute bottom-0 w-8 h-1 bg-slate-400/20 rounded-full blur-[2px]" />
              </div>
            </motion.div>
          );
        })}

      {/* Render Current User Avatar on Corridors */}
      {!queue.includes(currentUser.id) && currentUser.room === "campus" && (() => {
        return (
          <motion.div
            id="currentUserAvatar"
            animate={{ left: `${currentUser.x}%`, top: `${currentUser.y}%` }}
            transition={{ type: "spring", stiffness: 95, damping: 14 }}
            className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          >
            <div className="relative flex flex-col items-center">
              <div className="absolute bottom-full mb-1 bg-cyan-600 border border-cyan-400 text-slate-950 text-[9px] font-bold px-1.5 py-0.5 rounded-lg shadow-[0_0_12px_rgba(6,182,212,0.4)] whitespace-nowrap animate-bounce font-mono uppercase flex items-center gap-1">
                Você (Corredor)
              </div>

              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-2xl border-2 border-white/25 ring-4 ring-cyan-500/20 ${currentUser.color}`}>
                {currentUser.avatar}
              </div>

              <span className="absolute -bottom-1.5 w-6 h-2 bg-cyan-500/50 rounded-full blur-[3px]" />
            </div>
          </motion.div>
        );
      })()}
    </div>
  );
}
