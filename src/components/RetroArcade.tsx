import React, { useState, useEffect, useRef } from "react";

const GRID_SIZE = 15;
const CELL_COUNT = 15;

type Point = { x: number; y: number };

export default function RetroArcade() {
  const [snake, setSnake] = useState<Point[]>([
    { x: 7, y: 7 },
    { x: 7, y: 8 },
    { x: 7, y: 9 },
  ]);
  const [food, setFood] = useState<Point>({ x: 4, y: 4 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 }); // Moving up initially
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return Number(localStorage.getItem("campus_arcade_high_score") || "0");
  });

  const nextDirRef = useRef<Point>({ x: 0, y: -1 });

  // Generate random food not on snake
  const generateFood = (currentSnake: Point[]): Point => {
    while (true) {
      const newFood = {
        x: Math.floor(Math.random() * CELL_COUNT),
        y: Math.floor(Math.random() * CELL_COUNT),
      };
      const onSnake = currentSnake.some(
        (cell) => cell.x === newFood.x && cell.y === newFood.y
      );
      if (!onSnake) return newFood;
    }
  };

  // Main game loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const gameLoop = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = nextDirRef.current;
        setDirection(currentDir);

        const newHead = {
          x: (head.x + currentDir.x + CELL_COUNT) % CELL_COUNT,
          y: (head.y + currentDir.y + CELL_COUNT) % CELL_COUNT,
        };

        // Check self-collision
        const selfCollision = prevSnake.some(
          (cell) => cell.x === newHead.x && cell.y === newHead.y
        );

        if (selfCollision) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem("campus_arcade_high_score", String(nextScore));
            }
            return nextScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail
        }

        return newSnake;
      });
    }, 150);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, food, highScore]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted) return;
      
      switch (e.key) {
        case "ArrowUp":
          if (direction.y !== 1) nextDirRef.current = { x: 0, y: -1 };
          e.preventDefault();
          break;
        case "ArrowDown":
          if (direction.y !== -1) nextDirRef.current = { x: 0, y: 1 };
          e.preventDefault();
          break;
        case "ArrowLeft":
          if (direction.x !== 1) nextDirRef.current = { x: -1, y: 0 };
          e.preventDefault();
          break;
        case "ArrowRight":
          if (direction.x !== -1) nextDirRef.current = { x: 1, y: 0 };
          e.preventDefault();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [direction, gameStarted]);

  const startGame = () => {
    setSnake([
      { x: 7, y: 7 },
      { x: 7, y: 8 },
      { x: 7, y: 9 },
    ]);
    setFood({ x: 4, y: 4 });
    setDirection({ x: 0, y: -1 });
    nextDirRef.current = { x: 0, y: -1 };
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  // Manual touch / click D-pad controls for mobile and accessibility
  const handleDpad = (dir: "up" | "down" | "left" | "right") => {
    if (!gameStarted) return;
    switch (dir) {
      case "up":
        if (direction.y !== 1) nextDirRef.current = { x: 0, y: -1 };
        break;
      case "down":
        if (direction.y !== -1) nextDirRef.current = { x: 0, y: 1 };
        break;
      case "left":
        if (direction.x !== 1) nextDirRef.current = { x: -1, y: 0 };
        break;
      case "right":
        if (direction.x !== -1) nextDirRef.current = { x: 1, y: 0 };
        break;
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded p-4 flex flex-col md:flex-row gap-5 h-full min-h-[380px] shadow-lg font-mono items-stretch">
      
      {/* Game Screen Left Column */}
      <div className="flex-1 flex flex-col justify-between space-y-3">
        <div className="border-b border-slate-800 pb-2">
          <span className="text-xs font-bold text-pink-400 uppercase tracking-widest">
            🕹️ LOUNGE_ARCADE_CABINET
          </span>
          <h3 className="text-[10px] text-slate-500 uppercase mt-0.5">
            GATHER_SNAKE_v1.0 // PRESS DIRECTIONS TO STEER
          </h3>
        </div>

        {/* Snake Grid Board */}
        <div className="relative border-4 border-slate-950 rounded bg-slate-950 aspect-square w-full max-w-[260px] mx-auto overflow-hidden shadow-inner flex flex-col justify-between">
          
          {/* CRTs Scanlines Overlay */}
          <div className="absolute inset-0 bg-pink-500/5 pointer-events-none z-10">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px]" />
          </div>

          {!gameStarted ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-slate-950/90 z-20 space-y-3">
              <span className="text-4xl animate-bounce">🐍</span>
              <div className="text-sm font-bold text-pink-400 animate-pulse uppercase">
                Insert Coin to Play!
              </div>
              <p className="text-[9px] text-slate-500 max-w-[180px] uppercase leading-relaxed">
                Use as setas do teclado ou o controle na tela para comer a maçã e crescer sem colidir!
              </p>
              <button
                onClick={startGame}
                className="px-4 py-1.5 bg-pink-600 hover:bg-pink-500 text-slate-950 font-bold border border-pink-400 text-xs rounded uppercase tracking-wider transition-all shadow-[0_0_12px_rgba(244,63,94,0.4)] cursor-pointer"
              >
                Start Game 🕹️
              </button>
            </div>
          ) : gameOver ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-slate-950/95 z-20 space-y-3">
              <span className="text-3xl">💀</span>
              <div className="text-sm font-bold text-rose-500 uppercase">
                Game Over!
              </div>
              <div className="text-xs font-bold text-slate-300">
                SCORE: {score} PTS
              </div>
              <button
                onClick={startGame}
                className="px-3 py-1 bg-pink-600 hover:bg-pink-500 text-slate-950 font-bold border border-pink-400 text-[10px] rounded uppercase transition-all shadow-[0_0_12px_rgba(244,63,94,0.4)] cursor-pointer"
              >
                Play Again 🔄
              </button>
            </div>
          ) : (
            // Render grid
            <div className="grid grid-cols-15 grid-rows-15 w-full h-full p-1 gap-[1px] bg-slate-950">
              {Array.from({ length: CELL_COUNT }).map((_, y) => (
                <div key={y} className="flex">
                  {Array.from({ length: CELL_COUNT }).map((_, x) => {
                    const isHead = snake[0].x === x && snake[0].y === y;
                    const isBody = snake.slice(1).some((cell) => cell.x === x && cell.y === y);
                    const isFood = food.x === x && food.y === y;

                    return (
                      <div
                        key={x}
                        className={`aspect-square w-full rounded-sm transition-all ${
                          isHead
                            ? "bg-gradient-to-tr from-pink-500 to-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.7)]"
                            : isBody
                            ? "bg-pink-600/60"
                            : isFood
                            ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                            : "bg-slate-900/20 border-[0.5px] border-slate-900/10"
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Telemetry info footer */}
        <div className="flex justify-between items-center bg-slate-950/60 p-2 rounded border border-slate-800/80 text-[9px] text-slate-400 font-mono">
          <span>HIGH_SCORE: {highScore} PTS</span>
          <span className="text-pink-400 animate-pulse">● LIVE_ARCADE</span>
        </div>
      </div>

      {/* Control D-Pad Right Column */}
      <div className="md:w-40 flex flex-col justify-between bg-slate-950/40 p-3 rounded border border-slate-800/60 text-center">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Scoreboard</span>
          <div className="text-2xl font-bold font-mono text-pink-300 mt-1">{score}</div>
          <span className="text-[8px] text-slate-500 uppercase block mt-0.5">points accumulated</span>
        </div>

        {/* Virtual Controller */}
        <div className="my-4 flex flex-col items-center">
          <span className="text-[8px] text-slate-500 uppercase tracking-widest font-mono mb-2 block">D-PAD</span>
          <div className="grid grid-cols-3 gap-1.5 w-24 h-24">
            <div />
            <button
              onClick={() => handleDpad("up")}
              className="bg-slate-900 border border-slate-800 hover:bg-slate-800 active:scale-90 text-slate-400 hover:text-white rounded flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              ▲
            </button>
            <div />
            <button
              onClick={() => handleDpad("left")}
              className="bg-slate-900 border border-slate-800 hover:bg-slate-800 active:scale-90 text-slate-400 hover:text-white rounded flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              ◀
            </button>
            <div className="bg-slate-950 border border-slate-850 rounded-full flex items-center justify-center text-[7px] text-slate-600 font-bold uppercase">
              JOY
            </div>
            <button
              onClick={() => handleDpad("right")}
              className="bg-slate-900 border border-slate-800 hover:bg-slate-800 active:scale-90 text-slate-400 hover:text-white rounded flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              ▶
            </button>
            <div />
            <button
              onClick={() => handleDpad("down")}
              className="bg-slate-900 border border-slate-800 hover:bg-slate-800 active:scale-90 text-slate-400 hover:text-white rounded flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              ▼
            </button>
            <div />
          </div>
        </div>

        <div className="text-[8px] text-slate-500 uppercase tracking-tight font-mono leading-tight">
          Arcade cabinet: o relaxamento perfeito após o deploy!
        </div>
      </div>
    </div>
  );
}
