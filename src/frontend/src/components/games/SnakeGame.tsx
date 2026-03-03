import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useRef, useState } from "react";

const CELL_SIZE = 20;
const COLS = 16;
const ROWS = 20;
const WIDTH = COLS * CELL_SIZE;
const HEIGHT = ROWS * CELL_SIZE;

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Pt = { x: number; y: number };

function randPt(snake: Pt[]): Pt {
  let pt: Pt;
  do {
    pt = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
  return pt;
}

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    snake: [{ x: 8, y: 10 }] as Pt[],
    dir: "RIGHT" as Dir,
    nextDir: "RIGHT" as Dir,
    food: { x: 12, y: 10 } as Pt,
    score: 0,
    gameOver: false,
    running: false,
  });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = stateRef.current;

    // Background
    ctx.fillStyle = "#0f0f1a";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Grid
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, HEIGHT);
      ctx.stroke();
    }
    for (let j = 0; j <= ROWS; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * CELL_SIZE);
      ctx.lineTo(WIDTH, j * CELL_SIZE);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = "#ff6b9d";
    const fx = s.food.x * CELL_SIZE;
    const fy = s.food.y * CELL_SIZE;
    ctx.beginPath();
    ctx.arc(
      fx + CELL_SIZE / 2,
      fy + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = "#ff4081";
    ctx.font = `${CELL_SIZE - 4}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🍎", fx + CELL_SIZE / 2, fy + CELL_SIZE / 2);

    // Snake
    s.snake.forEach((pt, i) => {
      const x = pt.x * CELL_SIZE;
      const y = pt.y * CELL_SIZE;
      const ratio = i / s.snake.length;
      // Head is brighter
      if (i === 0) {
        ctx.fillStyle = "#a855f7";
      } else {
        const l = Math.round(55 - ratio * 20);
        ctx.fillStyle = `hsl(280, 80%, ${l}%)`;
      }
      ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      // Snake head eyes
      if (i === 0) {
        ctx.fillStyle = "white";
        ctx.fillRect(x + 4, y + 4, 4, 4);
        ctx.fillRect(x + 12, y + 4, 4, 4);
        ctx.fillStyle = "#1a1a2e";
        ctx.fillRect(x + 5, y + 5, 2, 2);
        ctx.fillRect(x + 13, y + 5, 2, 2);
      }
    });
  }, []);

  const step = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver || !s.running) return;

    s.dir = s.nextDir;
    const head = { ...s.snake[0] };
    if (s.dir === "UP") head.y--;
    else if (s.dir === "DOWN") head.y++;
    else if (s.dir === "LEFT") head.x--;
    else if (s.dir === "RIGHT") head.x++;

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      s.gameOver = true;
      s.running = false;
      setGameOver(true);
      return;
    }
    // Self collision
    if (s.snake.some((p) => p.x === head.x && p.y === head.y)) {
      s.gameOver = true;
      s.running = false;
      setGameOver(true);
      return;
    }

    s.snake.unshift(head);

    if (head.x === s.food.x && head.y === s.food.y) {
      s.score++;
      setScore(s.score);
      s.food = randPt(s.snake);
    } else {
      s.snake.pop();
    }

    draw();
  }, [draw]);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.snake = [{ x: 8, y: 10 }];
    s.dir = "RIGHT";
    s.nextDir = "RIGHT";
    s.food = { x: 12, y: 10 };
    s.score = 0;
    s.gameOver = false;
    s.running = true;
    setScore(0);
    setGameOver(false);
    setStarted(true);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(step, 120);
    draw();
  }, [step, draw]);

  useEffect(() => {
    draw();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [draw]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (!s.running) return;
      if (e.key === "ArrowUp" && s.dir !== "DOWN") s.nextDir = "UP";
      else if (e.key === "ArrowDown" && s.dir !== "UP") s.nextDir = "DOWN";
      else if (e.key === "ArrowLeft" && s.dir !== "RIGHT") s.nextDir = "LEFT";
      else if (e.key === "ArrowRight" && s.dir !== "LEFT") s.nextDir = "RIGHT";
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeStart.current) return;
    const dx = e.changedTouches[0].clientX - swipeStart.current.x;
    const dy = e.changedTouches[0].clientY - swipeStart.current.y;
    const s = stateRef.current;
    if (!s.running) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0 && s.dir !== "LEFT") s.nextDir = "RIGHT";
      else if (dx < 0 && s.dir !== "RIGHT") s.nextDir = "LEFT";
    } else {
      if (dy > 0 && s.dir !== "UP") s.nextDir = "DOWN";
      else if (dy < 0 && s.dir !== "DOWN") s.nextDir = "UP";
    }
    swipeStart.current = null;
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="flex items-center justify-between w-full max-w-xs">
        <h2 className="font-display font-bold text-xl">🐍 Snake</h2>
        <div className="bg-muted rounded-full px-3 py-1 font-display font-bold text-primary">
          Score: {score}
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="rounded-xl border border-border"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          data-ocid="game.canvas_target"
        />
        {(!started || gameOver) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 rounded-xl">
            {gameOver ? (
              <>
                <div className="text-5xl mb-2">💀</div>
                <p className="font-display text-2xl font-bold">Game Over!</p>
                <p className="font-body text-muted-foreground">
                  Score: {score}
                </p>
              </>
            ) : (
              <>
                <div className="text-5xl mb-2">🐍</div>
                <p className="font-display text-xl font-bold">Snake Game</p>
                <p className="font-body text-muted-foreground text-sm">
                  Use arrow keys or swipe
                </p>
              </>
            )}
            <Button
              onClick={startGame}
              className="mt-4 gradient-primary border-0 text-white font-display"
            >
              {gameOver ? "Play Again" : "Start Game"}
            </Button>
          </div>
        )}
      </div>

      {/* Touch controls */}
      <div className="grid grid-cols-3 gap-2 w-36">
        <div />
        <button
          type="button"
          onTouchStart={() => {
            if (stateRef.current.dir !== "DOWN")
              stateRef.current.nextDir = "UP";
          }}
          className="bg-muted rounded-lg py-2 flex items-center justify-center text-lg active:bg-primary/30"
        >
          ⬆️
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => {
            if (stateRef.current.dir !== "RIGHT")
              stateRef.current.nextDir = "LEFT";
          }}
          className="bg-muted rounded-lg py-2 flex items-center justify-center text-lg active:bg-primary/30"
        >
          ⬅️
        </button>
        <button
          type="button"
          onTouchStart={() => {
            if (stateRef.current.dir !== "UP")
              stateRef.current.nextDir = "DOWN";
          }}
          className="bg-muted rounded-lg py-2 flex items-center justify-center text-lg active:bg-primary/30"
        >
          ⬇️
        </button>
        <button
          type="button"
          onTouchStart={() => {
            if (stateRef.current.dir !== "LEFT")
              stateRef.current.nextDir = "RIGHT";
          }}
          className="bg-muted rounded-lg py-2 flex items-center justify-center text-lg active:bg-primary/30"
        >
          ➡️
        </button>
      </div>
    </div>
  );
}
