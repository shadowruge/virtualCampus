import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const ZEN_QUOTES = [
  "A mente é como a água. Quando está calma, consegue refletir as coisas com clareza.",
  "Inspire paz, expire ansiedade. Sinta o peso saindo de seus ombros.",
  "O momento presente é o único momento sobre o qual temos controle absoluto.",
  "Sua mente calma é sua maior arma contra os desafios do mundo exterior.",
  "Silencie os ruídos do mundo por um instante para escutar a si mesmo.",
  "A concentração é a arte de libertar-se de tudo aquilo que não importa agora.",
];

export default function FocusBubble() {
  const [breathPhase, setBreathPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [seconds, setSeconds] = useState(4);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Breathing cycle timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          // Switch phase
          if (breathPhase === "inhale") {
            setBreathPhase("hold");
            return 4;
          } else if (breathPhase === "hold") {
            setBreathPhase("exhale");
            return 4;
          } else {
            setBreathPhase("inhale");
            // Change quote periodically at the start of inhale
            setQuoteIndex((q) => (q + 1) % ZEN_QUOTES.length);
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [breathPhase]);

  const getPhaseText = () => {
    switch (breathPhase) {
      case "inhale": return "Inale pelo nariz...";
      case "hold": return "Segure o ar...";
      case "exhale": return "Solte lentamente pela boca...";
    }
  };

  const getBubbleScale = () => {
    switch (breathPhase) {
      case "inhale": return 1.4;
      case "hold": return 1.4;
      case "exhale": return 0.9;
    }
  };

  const getBubbleColor = () => {
    switch (breathPhase) {
      case "inhale": return "bg-emerald-500/25 border-emerald-400 shadow-emerald-500/10";
      case "hold": return "bg-teal-500/30 border-teal-400 shadow-teal-500/20";
      case "exhale": return "bg-indigo-500/20 border-indigo-400 shadow-indigo-500/10";
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 text-center space-y-6 flex flex-col justify-center items-center h-full min-h-[380px] shadow-lg">
      <div className="space-y-1">
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">
          Espaço Zen & Respiração
        </span>
        <h3 className="text-xl font-display font-semibold text-slate-100">
          Bolha de Respiração Guiada
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Pratique a técnica quadrada (4-4-4) para oxigenar o cérebro e aliviar o estresse acumulado durante o dia.
        </p>
      </div>

      {/* Breathing Guide Animation */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Outer pulse */}
        <div className="absolute inset-0 rounded-full border border-slate-800/80 animate-ping opacity-25" />

        {/* Dynamic breathing bubble */}
        <motion.div
          animate={{
            scale: getBubbleScale(),
          }}
          transition={{
            duration: breathPhase === "hold" ? 0.2 : 4,
            ease: "easeInOut",
          }}
          className={`w-28 h-28 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-colors duration-500 ${getBubbleColor()}`}
        >
          <span className="text-2xl font-bold font-mono text-white mb-0.5">
            {seconds}
          </span>
          <span className="text-[9px] uppercase tracking-wider text-slate-200 font-mono">
            segundos
          </span>
        </motion.div>
      </div>

      {/* Instructions & Phase Text */}
      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-slate-200 transition-all font-display duration-300">
          {getPhaseText()}
        </h4>

        {/* Quote Slideshow */}
        <div className="min-h-[48px] max-w-sm mx-auto">
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.6 }}
              className="text-[11px] text-slate-400 italic leading-relaxed"
            >
              &ldquo;{ZEN_QUOTES[quoteIndex]}&rdquo;
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
