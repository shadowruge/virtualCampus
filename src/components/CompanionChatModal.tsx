import React, { useState, useRef, useEffect } from "react";
import { Room } from "../types";

interface CompanionChatModalProps {
  room: Room;
  chatHistory: { role: "user" | "model"; text: string }[];
  isTyping: boolean;
  onSendMessage: (text: string) => void;
  onClose: () => void;
}

export default function CompanionChatModal({
  room,
  chatHistory,
  isTyping,
  onSendMessage,
  onClose,
}: CompanionChatModalProps) {
  const [inputText, setInputText] = useState("");
  const modalContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modalContainerRef.current) {
      modalContainerRef.current.scrollTop = modalContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !isTyping) {
      onSendMessage(inputText.trim());
      setInputText("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        id="companionChatCard"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-2xl flex flex-col h-[500px]"
      >
        {/* Header */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-xl filter drop-shadow">
              {room.companionAvatar}
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5 uppercase tracking-wide">
                {room.companionName}
                <span className="inline-flex w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              </h3>
              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">
                {room.companionRole} // PORTAL: #{room.id.toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-mono cursor-pointer transition-all"
            title="Fechar conversa"
          >
            [X]
          </button>
        </div>

        {/* Chat Stream */}
        <div ref={modalContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/20 font-sans">
          {/* Greeting message */}
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded bg-slate-950 border border-slate-800 flex items-center justify-center text-xs select-none">
              {room.companionAvatar}
            </div>
            <div className="bg-slate-850 text-slate-200 text-xs px-3 py-2 rounded rounded-tl-none max-w-[85%] leading-relaxed border border-slate-800">
              Olá! Eu sou {room.companionName}, {room.companionRole.toLowerCase()}. Fico muito feliz em falar com você aqui no {room.name}. Como posso te ajudar hoje? 😊
            </div>
          </div>

          {/* Conversations */}
          {chatHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "model" && (
                <div className="w-6 h-6 rounded bg-slate-950 border border-slate-800 flex items-center justify-center text-xs select-none">
                  {room.companionAvatar}
                </div>
              )}

              <div
                className={`text-xs px-3 py-2 rounded leading-relaxed max-w-[85%] shadow-md whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-cyan-600 text-slate-950 border border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.15)] rounded-tr-none font-medium"
                    : "bg-slate-850 text-slate-200 rounded-tl-none border border-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-slate-950 border border-slate-800 flex items-center justify-center text-xs select-none animate-pulse">
                {room.companionAvatar}
              </div>
              <div className="bg-cyan-950/20 text-cyan-400 border border-cyan-500/15 text-xs px-3 py-1.5 rounded rounded-tl-none flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide">
                <span>{room.companionName} IS_TYPING</span>
                <span className="flex gap-1">
                  <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" />
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950/60 flex gap-2">
          <input
            id="companionInput"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isTyping}
            placeholder={`Converse com ${room.companionName}...`}
            className="flex-1 bg-slate-950 border border-slate-800 rounded px-3.5 py-2 text-slate-100 placeholder-slate-600 text-xs font-mono outline-none transition-all focus:border-cyan-500 disabled:opacity-50"
            maxLength={250}
          />
          <button
            id="companionSendButton"
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 text-xs font-bold px-4 py-2 rounded transition-all shadow-[0_0_12px_rgba(6,182,212,0.15)] cursor-pointer active:scale-95 font-mono uppercase tracking-wider"
          >
            SEND
          </button>
        </form>
      </div>
    </div>
  );
}
