import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { useCallback, useState } from "react";

// Simple Ludo: 4 players, 4 tokens each, simplified path
// Token starts at home (position -1), enters at start position,
// path has 52 cells, needs to reach HOME (position 52+)

const PLAYER_COLORS = ["#ef4444", "#22c55e", "#3b82f6", "#f59e0b"];
const PLAYER_NAMES = ["Red", "Green", "Blue", "Yellow"];
const PLAYER_EMOJIS = ["🔴", "🟢", "🔵", "🟡"];
const NUM_PLAYERS = 4;
const NUM_TOKENS = 4;
const PATH_LENGTH = 52;

type Token = { pos: number; finished: boolean };
type PlayerTokens = Token[];

function initTokens(): Token[] {
  return Array.from({ length: NUM_TOKENS }, () => ({
    pos: -1,
    finished: false,
  }));
}

function canMove(token: Token, roll: number): boolean {
  if (token.finished) return false;
  if (token.pos === -1 && roll !== 6) return false;
  if (token.pos !== -1 && token.pos + roll > PATH_LENGTH) return false;
  return true;
}

export default function LudoGame() {
  const [tokens, setTokens] = useState<PlayerTokens[]>(
    Array.from({ length: NUM_PLAYERS }, initTokens),
  );
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [rolled, setRolled] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [message, setMessage] = useState(
    `${PLAYER_NAMES[0]}'s turn! Roll the dice.`,
  );
  const [rolling, setRolling] = useState(false);

  const rollDice = async () => {
    if (rolling || rolled) return;
    setRolling(true);
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 80));
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceValue(roll);
    setRolling(false);
    setRolled(true);

    const movable = tokens[currentPlayer].some((t) => canMove(t, roll));
    if (!movable) {
      setMessage(
        `${PLAYER_NAMES[currentPlayer]} rolled ${roll} — no moves! Next turn.`,
      );
      setTimeout(() => endTurn(roll !== 6), 1200);
    } else {
      setMessage(
        `${PLAYER_NAMES[currentPlayer]} rolled ${roll}! Click a token to move.`,
      );
    }
  };

  const moveToken = useCallback(
    (tokenIdx: number) => {
      if (!rolled || diceValue === null) return;
      const roll = diceValue;
      const playerTokens = tokens[currentPlayer];
      const token = playerTokens[tokenIdx];
      if (!canMove(token, roll)) return;

      let newPos: number;
      let finished = false;

      if (token.pos === -1) {
        newPos = 0; // Enter board
      } else {
        newPos = token.pos + roll;
      }

      if (newPos >= PATH_LENGTH) {
        newPos = PATH_LENGTH;
        finished = true;
      }

      const updatedTokens = tokens.map((pt, pi) => {
        if (pi !== currentPlayer) return pt;
        return pt.map((t, ti) => {
          if (ti !== tokenIdx) return t;
          return { pos: newPos, finished };
        });
      });

      setTokens(updatedTokens);

      // Check win
      if (updatedTokens[currentPlayer].every((t) => t.finished)) {
        setWinner(currentPlayer);
        setMessage(`🏆 ${PLAYER_NAMES[currentPlayer]} wins!`);
        return;
      }

      setMessage(
        finished
          ? `Token reached home! ${roll === 6 ? "Roll again!" : ""}`
          : `Token moved to position ${newPos}.`,
      );
      setRolled(false);
      endTurn(roll !== 6);
    },
    [currentPlayer, diceValue, rolled, tokens],
  );

  const endTurn = (advance: boolean) => {
    setRolled(false);
    if (advance) {
      const next = (currentPlayer + 1) % NUM_PLAYERS;
      setCurrentPlayer(next);
      setMessage(`${PLAYER_NAMES[next]}'s turn! Roll the dice.`);
    } else {
      setMessage(`${PLAYER_NAMES[currentPlayer]}'s turn again! Roll.`);
    }
  };

  const reset = () => {
    setTokens(Array.from({ length: NUM_PLAYERS }, initTokens));
    setCurrentPlayer(0);
    setDiceValue(null);
    setRolled(false);
    setWinner(null);
    setMessage(`${PLAYER_NAMES[0]}'s turn! Roll the dice.`);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <h2 className="font-display font-bold text-xl">🎯 Ludo</h2>
      <p className="text-muted-foreground text-sm font-body text-center px-4">
        {message}
      </p>

      {/* Current player indicator */}
      <div className="flex gap-2">
        {PLAYER_NAMES.map((name, i) => (
          <div
            key={`indicator-${name}`}
            className={`px-2 py-1 rounded-full text-xs font-body transition-all ${
              currentPlayer === i && winner === null
                ? "text-white font-bold scale-110"
                : "text-muted-foreground"
            }`}
            style={{
              backgroundColor:
                currentPlayer === i && winner === null
                  ? PLAYER_COLORS[i]
                  : "transparent",
              border: `1px solid ${PLAYER_COLORS[i]}40`,
            }}
          >
            {PLAYER_EMOJIS[i]} {name}
          </div>
        ))}
      </div>

      {/* Token boards */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {tokens.map((playerTokens, pi) => (
          <div
            key={`board-${PLAYER_NAMES[pi]}`}
            className="rounded-xl p-3 border"
            style={{
              borderColor: `${PLAYER_COLORS[pi]}40`,
              backgroundColor: `${PLAYER_COLORS[pi]}10`,
            }}
          >
            <div
              className="text-xs font-body font-bold mb-2"
              style={{ color: PLAYER_COLORS[pi] }}
            >
              {PLAYER_EMOJIS[pi]} {PLAYER_NAMES[pi]}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {playerTokens.map((token, ti) => (
                <motion.button
                  key={
                    [
                      "t00",
                      "t01",
                      "t02",
                      "t03",
                      "t10",
                      "t11",
                      "t12",
                      "t13",
                      "t20",
                      "t21",
                      "t22",
                      "t23",
                      "t30",
                      "t31",
                      "t32",
                      "t33",
                    ][pi * 4 + ti]
                  }
                  whileTap={{ scale: 0.9 }}
                  onClick={() => pi === currentPlayer && moveToken(ti)}
                  disabled={
                    pi !== currentPlayer ||
                    !rolled ||
                    !canMove(token, diceValue ?? 0)
                  }
                  className={`h-10 rounded-lg text-xs font-body transition-all ${
                    token.finished
                      ? "opacity-50 cursor-not-allowed"
                      : pi === currentPlayer &&
                          rolled &&
                          canMove(token, diceValue ?? 0)
                        ? "animate-pulse cursor-pointer"
                        : ""
                  }`}
                  style={{
                    backgroundColor: token.finished
                      ? "#22c55e20"
                      : `${PLAYER_COLORS[pi]}30`,
                    border: `1px solid ${PLAYER_COLORS[pi]}60`,
                    color: PLAYER_COLORS[pi],
                  }}
                >
                  {token.finished
                    ? "🏠"
                    : token.pos === -1
                      ? "🏁"
                      : `#${token.pos}`}
                </motion.button>
              ))}
            </div>
            {/* Progress */}
            <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(playerTokens.filter((t) => t.finished).length / NUM_TOKENS) * 100}%`,
                  backgroundColor: PLAYER_COLORS[pi],
                }}
              />
            </div>
            <div className="text-xs text-muted-foreground font-body mt-1 text-right">
              {playerTokens.filter((t) => t.finished).length}/{NUM_TOKENS} home
            </div>
          </div>
        ))}
      </div>

      {/* Dice */}
      <div className="text-7xl select-none">
        {diceValue !== null
          ? ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][diceValue - 1]
          : "🎲"}
      </div>

      {winner !== null ? (
        <div className="text-center">
          <p className="text-2xl font-display font-bold text-yellow-400 mb-3">
            {PLAYER_EMOJIS[winner]} {PLAYER_NAMES[winner]} Wins! 🏆
          </p>
          <Button
            onClick={reset}
            className="gradient-primary border-0 text-white font-display"
          >
            Play Again
          </Button>
        </div>
      ) : (
        <Button
          onClick={rollDice}
          disabled={rolling || rolled}
          className="gradient-primary border-0 text-white font-display px-8"
          data-ocid="game.ludo_button"
        >
          {rolling ? "Rolling..." : rolled ? "Move a token ↑" : "🎲 Roll Dice"}
        </Button>
      )}
    </div>
  );
}
