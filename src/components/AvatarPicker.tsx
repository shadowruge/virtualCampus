import React, { useState } from "react";
import { AVATAR_EMOJIS, AVATAR_COLORS } from "../data";

interface AvatarPickerProps {
  onEnter: (name: string, avatar: string, color: string) => void;
}

export default function AvatarPicker({ onEnter }: AvatarPickerProps) {
  const [name, setName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState(AVATAR_EMOJIS[0].emoji);
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[5].bg); // default indigo

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length >= 2) {
      onEnter(name.trim(), selectedEmoji, selectedColor);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 font-sans">
      <div 
        id="loginContainer"
        className="w-full max-w-md bg-slate-900/50 border border-slate-800 rounded p-6 md:p-8 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
          <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center text-slate-950 font-bold font-mono">
            G
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-white uppercase tracking-wider font-display">Virtual_Campus_v4.02</span>
            <span className="text-[10px] text-slate-500 font-mono">ROOT / LOGIN / CREATIVE_GATHER_SPACE</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Preview Avatar */}
          <div className="flex flex-col items-center justify-center py-4 bg-slate-950/40 rounded border border-slate-800/60">
            <div className={`w-14 h-14 rounded flex items-center justify-center text-3xl border shadow-lg animate-pulse ${selectedColor} border-white/20`}>
              {selectedEmoji}
            </div>
            <span className="text-[9px] text-slate-500 mt-2 uppercase tracking-widest font-mono">
              AVATAR_PREVIEW_READY
            </span>
          </div>

          {/* Nome */}
          <div>
            <label htmlFor="userNameInput" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
              NOME_OU_APELIDO // USERNAME
            </label>
            <input
              id="userNameInput"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 16))}
              placeholder="Ex: Amanda, Carlos..."
              required
              minLength={2}
              maxLength={16}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded px-3 py-2 text-slate-100 placeholder-slate-700 text-xs font-mono outline-none transition-all"
            />
          </div>

          {/* Seleção do Emoji */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
              SELECT_ICON // SELECIONAR_AVATAR
            </label>
            <div className="grid grid-cols-8 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-950/40 rounded border border-slate-800/60">
              {AVATAR_EMOJIS.map((item) => (
                <button
                  id={`avatar-emoji-${item.label}`}
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedEmoji(item.emoji)}
                  className={`aspect-square rounded flex items-center justify-center text-xl transition-all hover:bg-slate-800/80 active:scale-95 cursor-pointer ${
                    selectedEmoji === item.emoji 
                      ? "bg-cyan-950 border border-cyan-500 text-white scale-105" 
                      : ""
                  }`}
                  title={item.label}
                >
                  {item.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Seleção de Cores */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
              SELECT_COLOR // COR_DO_CRACHA
            </label>
            <div className="flex flex-wrap gap-2 p-2 bg-slate-950/40 rounded border border-slate-800/60 justify-center">
              {AVATAR_COLORS.map((col) => (
                <button
                  id={`avatar-color-${col.name}`}
                  key={col.bg}
                  type="button"
                  onClick={() => setSelectedColor(col.bg)}
                  className={`w-5 h-5 rounded-full transition-all duration-200 active:scale-90 hover:scale-110 cursor-pointer ${col.bg} ${
                    selectedColor === col.bg 
                      ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900 scale-110 shadow-lg" 
                      : "opacity-60 hover:opacity-100"
                  }`}
                  title={col.name}
                />
              ))}
            </div>
          </div>

          {/* Botão de Entrar */}
          <button
            id="enterCampusButton"
            type="submit"
            disabled={name.trim().length < 2}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold py-2.5 px-4 rounded border border-cyan-400 font-mono text-xs uppercase tracking-wider transition-all duration-200 shadow-[0_0_15px_rgba(6,182,212,0.3)] active:scale-[0.98] cursor-pointer"
          >
            CONNECT_TO_CAMPUS_NET 🚀
          </button>
        </form>
      </div>
    </div>
  );
}
