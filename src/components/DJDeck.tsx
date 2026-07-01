import React, { useState, useEffect } from "react";

type SynthNote = {
  key: string;
  name: string;
  freq: number;
  color: string;
  borderColor: string;
};

const SYNTH_NOTES: SynthNote[] = [
  { key: "1", name: "C4 (Dó)", freq: 261.63, color: "bg-indigo-500/20 text-indigo-300", borderColor: "border-indigo-500/50" },
  { key: "2", name: "D4 (Ré)", freq: 293.66, color: "bg-blue-500/20 text-blue-300", borderColor: "border-blue-500/50" },
  { key: "3", name: "E4 (Mi)", freq: 329.63, color: "bg-cyan-500/20 text-cyan-300", borderColor: "border-cyan-500/50" },
  { key: "4", name: "F4 (Fá)", freq: 349.23, color: "bg-teal-500/20 text-teal-300", borderColor: "border-teal-500/50" },
  { key: "5", name: "G4 (Sol)", freq: 392.00, color: "bg-emerald-500/20 text-emerald-300", borderColor: "border-emerald-500/50" },
  { key: "6", name: "A4 (Lá)", freq: 440.00, color: "bg-amber-500/20 text-amber-300", borderColor: "border-amber-500/50" },
  { key: "7", name: "B4 (Si)", freq: 493.88, color: "bg-orange-500/20 text-orange-300", borderColor: "border-orange-500/50" },
  { key: "8", name: "C5 (Dó)", freq: 523.25, color: "bg-rose-500/20 text-rose-300", borderColor: "border-rose-500/50" },
];

export default function DJDeck() {
  const [oscType, setOscType] = useState<OscillatorType>("triangle"); // triangle is nice and retro 8-bit
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [loopIntervalId, setLoopIntervalId] = useState<NodeJS.Timeout | null>(null);

  const playNote = (freq: number, keyName: string) => {
    try {
      // Create new AudioContext safely
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      // Simple ADSR envelope
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.45);

      // Set key active animation
      setActiveKey(keyName);
      setTimeout(() => {
        setActiveKey((prev) => (prev === keyName ? null : prev));
      }, 200);
    } catch (err) {
      console.warn("Web Audio API blocked or not supported:", err);
    }
  };

  // Listen to keyboard number inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const matchedNote = SYNTH_NOTES.find((n) => n.key === e.key);
      if (matchedNote) {
        playNote(matchedNote.freq, matchedNote.key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [oscType]);

  // Cyberpunk melody loop
  const toggleMelodyLoop = () => {
    if (isLooping && loopIntervalId) {
      clearInterval(loopIntervalId);
      setLoopIntervalId(null);
      setIsLooping(false);
      return;
    }

    setIsLooping(true);
    let noteIndex = 0;
    
    // A nice sci-fi cyber scale sequence
    const sequence = [0, 2, 4, 2, 5, 4, 7, 6, 4, 3, 2, 0];

    const interval = setInterval(() => {
      const step = sequence[noteIndex];
      const note = SYNTH_NOTES[step];
      playNote(note.freq, note.key);
      
      noteIndex = (noteIndex + 1) % sequence.length;
    }, 250);

    setLoopIntervalId(interval);
  };

  // Clean loops on unmount
  useEffect(() => {
    return () => {
      if (loopIntervalId) clearInterval(loopIntervalId);
    };
  }, [loopIntervalId]);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded p-4 flex flex-col h-full min-h-[380px] justify-between shadow-lg font-mono">
      <div className="border-b border-slate-800 pb-2">
        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
          🎹 SYNTHESIZER_DJ_DECK
        </span>
        <h3 className="text-[10px] text-slate-500 uppercase mt-0.5">
          PLAY_WITH_1-8_KEYS_OR_CLICK_PADS // AUDIO_SYNTH_CORE
        </h3>
      </div>

      {/* Osc options */}
      <div className="flex gap-2 bg-slate-950 border border-slate-850 p-2 rounded justify-between items-center text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 uppercase font-bold">WAVE:</span>
          <div className="flex gap-1">
            {(["sine", "triangle", "square", "sawtooth"] as OscillatorType[]).map((t) => (
              <button
                key={t}
                onClick={() => setOscType(t)}
                className={`px-2 py-0.5 rounded uppercase font-bold text-[8px] cursor-pointer ${
                  oscType === t
                    ? "bg-indigo-600 text-slate-950 font-bold"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Melody Player */}
        <button
          onClick={toggleMelodyLoop}
          className={`px-2 py-0.5 border text-[8px] uppercase font-bold rounded cursor-pointer transition-all ${
            isLooping
              ? "bg-emerald-950 border-emerald-500 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-pulse"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          {isLooping ? "Melodia: LIGADA" : "Auto Melodia 🎵"}
        </button>
      </div>

      {/* Pads keyboard grid */}
      <div className="grid grid-cols-4 gap-3.5 my-3">
        {SYNTH_NOTES.map((note) => {
          const isPressed = activeKey === note.key;
          return (
            <button
              id={`synth-pad-${note.key}`}
              key={note.key}
              onClick={() => playNote(note.freq, note.key)}
              className={`aspect-square border rounded p-2 flex flex-col justify-between items-center text-center cursor-pointer transition-all ${
                note.color
              } ${note.borderColor} ${
                isPressed
                  ? "scale-95 brightness-150 shadow-[0_0_12px_rgba(99,102,241,0.5)] border-white/50"
                  : "hover:scale-102 hover:border-slate-600"
              }`}
            >
              <span className="text-[10px] text-slate-500 font-bold">KEY {note.key}</span>
              <span className="text-sm font-bold block">{note.name.split(" ")[0]}</span>
              <span className="text-[8px] text-slate-500 font-sans tracking-wide font-medium">
                {note.freq.toFixed(1)}Hz
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-between items-center bg-slate-950/60 p-2 rounded border border-slate-800 text-[8px] text-slate-500">
        <span>VOL: 12% ADSR_ENVELOPE</span>
        <span>OSCILLATOR: {oscType.toUpperCase()}</span>
      </div>
    </div>
  );
}
