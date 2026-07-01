import React, { useState } from "react";
import { StickyNote } from "../types";

interface WorkspaceNotesProps {
  notes: StickyNote[];
  onAddNote: (text: string, color: string) => void;
  onDeleteNote: (id: string) => void;
}

const PRESET_COLORS = [
  "bg-amber-100 border-amber-300 text-amber-950",   // Amber Yellow
  "bg-rose-100 border-rose-300 text-rose-950",       // Soft Pink
  "bg-emerald-100 border-emerald-300 text-emerald-950", // Soft Green
  "bg-sky-100 border-sky-300 text-sky-950",         // Soft Blue
  "bg-purple-100 border-purple-300 text-purple-950", // Soft Purple
];

export default function WorkspaceNotes({
  notes,
  onAddNote,
  onDeleteNote,
}: WorkspaceNotesProps) {
  const [noteText, setNoteText] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteText.trim()) {
      onAddNote(noteText.trim(), selectedColor);
      setNoteText("");
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 flex flex-col h-full min-h-[380px] shadow-lg">
      <div className="mb-4">
        <span className="text-xs font-bold text-sky-400 uppercase tracking-widest font-mono">
          Workspace Colaborativo
        </span>
        <h3 className="text-base font-display font-semibold text-slate-100">
          Mural de Post-its & Ideias
        </h3>
        <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
          Adicione notas adesivas para debater tópicos com seu time ou planejar sua rotina de brainstorm.
        </p>
      </div>

      {/* Sticky Notes Grid Scrollable */}
      <div className="flex-1 overflow-y-auto max-h-[220px] grid grid-cols-2 gap-3 p-1 mb-4 bg-slate-950/25 rounded-xl border border-slate-800/40 min-h-[140px]">
        {notes.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center text-center p-4">
            <span className="text-xl mb-1 filter drop-shadow">📌</span>
            <p className="text-[10px] text-slate-500 font-mono">Sem notas no mural.</p>
            <p className="text-[9px] text-slate-600 mt-0.5 max-w-[200px]">
              Digite uma nota no formulário abaixo para começar a estruturar suas ideias!
            </p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`p-3 rounded-lg border-2 shadow-sm relative group flex flex-col justify-between min-h-[90px] transition-transform hover:-rotate-1 hover:scale-[1.02] ${note.color}`}
            >
              <button
                onClick={() => onDeleteNote(note.id)}
                className="absolute top-1.5 right-1.5 w-4.5 h-4.5 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-black font-bold"
                title="Deletar Nota"
              >
                ×
              </button>
              
              <p className="text-[11px] leading-snug break-words font-sans font-medium pr-3 flex-1">
                {note.text}
              </p>

              <div className="mt-2 pt-1 border-t border-black/5 text-[8px] font-mono opacity-60 flex justify-between items-center">
                <span>Por: {note.author}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Note Form */}
      <form onSubmit={handleSubmit} className="space-y-3 pt-3 border-t border-slate-800">
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value.slice(0, 100))}
          placeholder="Escreva sua ideia aqui (máx 100 caracteres)..."
          required
          rows={2}
          maxLength={100}
          className="w-full bg-slate-950/60 border border-slate-800 focus:border-sky-500 rounded-lg p-2 text-slate-100 placeholder-slate-500 text-xs outline-none transition-all resize-none"
        />

        <div className="flex items-center justify-between gap-2">
          {/* Preset Color buttons */}
          <div className="flex gap-1.5">
            {PRESET_COLORS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setSelectedColor(col)}
                className={`w-5 h-5 rounded-md border transition-all active:scale-90 ${col.split(" ")[0]} ${col.split(" ")[1]} ${
                  selectedColor === col ? "scale-110 ring-2 ring-indigo-500 ring-offset-1 ring-offset-slate-900" : "opacity-80"
                }`}
              />
            ))}
          </div>

          <button
            id="addNoteButton"
            type="submit"
            className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs py-1.5 px-3 rounded-lg transition-all hover:scale-105 active:scale-95"
          >
            Afixar Nota 📌
          </button>
        </div>
      </form>
    </div>
  );
}
