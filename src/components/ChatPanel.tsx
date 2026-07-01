import React, { useState, useRef, useEffect } from "react";
import { Message } from "../types";
import { ROOMS } from "../data";

interface ChatPanelProps {
  messages: Message[];
  currentRoomId: string;
  onSendMessage: (text: string) => void;
  onAskCompanion: () => void;
}

export default function ChatPanel({
  messages,
  currentRoomId,
  onSendMessage,
  onAskCompanion,
}: ChatPanelProps) {
  const [inputText, setInputText] = useState("");
  const [filterMode, setFilterMode] = useState<"current" | "global">("current");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const room = ROOMS.find((r) => r.id === currentRoomId);

  const filteredMessages = messages.filter((msg) => {
    if (filterMode === "current") {
      // Show system messages, private companion responses, and messages belonging to the current room
      return !msg.room || msg.room === currentRoomId || msg.isSystem;
    }
    return true; // Show all messages
  });

  // Auto scroll to bottom without jumping the page window
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [filteredMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText.trim());
      setInputText("");
    }
  };

  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-[550px] md:h-[600px] bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-lg overflow-hidden shadow-xl">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
        <div>
          <h2 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] animate-pulse" />
            CAMPUS_CHAT_FEED
          </h2>
          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
            NODE: <span className="text-cyan-400 font-bold">#{room?.name.toUpperCase() || "LOBBY"}</span>
          </p>
        </div>

        {/* Filter Toggle */}
        <div className="flex bg-slate-950 border border-slate-800 p-0.5 rounded text-[9px] font-bold font-mono">
          <button
            id="chatFilterCurrent"
            onClick={() => setFilterMode("current")}
            className={`px-2 py-1 rounded transition-all cursor-pointer ${
              filterMode === "current" ? "bg-cyan-600 text-slate-950 shadow-[0_0_8px_rgba(6,182,212,0.3)]" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            NODE_ONLY
          </button>
          <button
            id="chatFilterGlobal"
            onClick={() => setFilterMode("global")}
            className={`px-2 py-1 rounded transition-all cursor-pointer ${
              filterMode === "global" ? "bg-cyan-600 text-slate-950 shadow-[0_0_8px_rgba(6,182,212,0.3)]" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            GLOBAL
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/20">
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <span className="text-3xl mb-2 filter drop-shadow">📡</span>
            <p className="text-xs text-slate-500 font-mono">Silêncio no canal...</p>
            <p className="text-[10px] text-slate-600 mt-1 max-w-xs font-mono uppercase">
              Escreva uma mensagem abaixo ou clique em um assistente de IA na sala para iniciar uma conversa!
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-1.5">
                  <div className="bg-slate-950/80 border border-slate-800/80 rounded px-3 py-1 text-[9px] text-slate-500 font-mono shadow-inner uppercase tracking-wider">
                    📢 {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.isOwn ? "items-end" : "items-start"}`}
              >
                {/* Message Header (Name + Time) */}
                <div className="flex items-center gap-1.5 mb-0.5 text-[9px] font-mono text-slate-500 px-1">
                  {!msg.isOwn && <span className="text-slate-300 font-bold">{msg.author}</span>}
                  {msg.avatar && <span className="text-xs">{msg.avatar}</span>}
                  <span>{formatTime(msg.timestamp)}</span>
                  {msg.room && filterMode === "global" && (
                    <span className="bg-slate-900 text-cyan-500 border border-cyan-500/20 px-1 rounded text-[8px] font-mono">
                      {msg.room.toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] rounded px-3 py-2 text-xs leading-relaxed shadow-md ${
                    msg.isOwn
                      ? "bg-cyan-600 text-slate-950 border border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.15)] rounded-tr-none font-medium"
                      : msg.isPrivate
                      ? "bg-slate-900 border border-cyan-500/30 text-cyan-300 rounded-tl-none font-sans"
                      : "bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Room AI helper call to action banner */}
      {room && (
        <div className="px-4 py-2.5 bg-cyan-950/10 border-t border-slate-800 flex items-center justify-between text-[10px] text-cyan-400 font-mono uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <span className="text-base">{room.companionAvatar}</span>
            <span>ASK <b>{room.companionName}</b> ({room.companionRole})?</span>
          </div>
          <button
            id="chatCompanionButton"
            onClick={onAskCompanion}
            className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-[9px] font-bold px-2 py-1 rounded border border-cyan-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            CONNECT_BOT 💬
          </button>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950/40 flex gap-2">
        <input
          id="chatMessageInput"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`MENSAGEM PARA #${room?.name.toUpperCase() || "LOBBY"}...`}
          className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100 placeholder-slate-600 text-xs font-mono outline-none transition-all focus:border-cyan-500"
          maxLength={200}
        />
        <button
          id="chatSendButton"
          type="submit"
          className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold px-4 py-2 rounded transition-all shadow-[0_0_12px_rgba(6,182,212,0.2)] cursor-pointer active:scale-95 font-mono uppercase tracking-wider"
        >
          SEND
        </button>
      </form>
    </div>
  );
}
