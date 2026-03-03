import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const TARGET = 100;

interface PlayerState {
  totalScore: number;
  turnScore: number;
}

export default function GreedyDice() {
  const [players, setPlayers] = useState<PlayerState[]>([
    { totalScore: 0, turnScore: 0 },
    { totalScore: 0, turnScore: 0 },
  ]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [message, setMessage] = useState("Roll the dice! Get to 100 first.");

  const rollDice = async () => {
    if (rolling || winner !== null) return;
    setRolling(true);
    // Animate dice roll
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => setTimeout(r, 80));
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceValue(roll);
    setRolling(false);

    if (roll === 1) {
      setMessage(`💀 Rolled a 1! Lost your turn score! Next player's turn.`);
      setPlayers((prev) => {
        const updated = [...prev];
        updated[currentPlayer] = { ...updated[currentPlayer], turnScore: 0 };
        return updated;
      });
      setTimeout(() => {
        setCurrentPlayer((p) => (p === 0 ? 1 : 0));
        setMessage("Roll the dice! Get to 100 first.");
      }, 1200);
    } else {
      setPlayers((prev) => {
        const updated = [...prev];
        updated[currentPlayer] = {
          ...updated[currentPlayer],
          turnScore: updated[currentPlayer].turnScore + roll,
        };
        return updated;
      });
      setMessage(`Rolled ${roll}! Hold to bank or keep rolling!`);
    }
  };

  const hold = () => {
    if (winner !== null) return;
    const newTotal =
      players[currentPlayer].totalScore + players[currentPlayer].turnScore;
    setPlayers((prev) => {
      const updated = [...prev];
      updated[currentPlayer] = { totalScore: newTotal, turnScore: 0 };
      return updated;
    });

    if (newTotal >= TARGET) {
      setWinner(currentPlayer);
      setMessage(
        `🏆 Player ${currentPlayer + 1} wins with ${newTotal} points!`,
      );
    } else {
      setCurrentPlayer((p) => (p === 0 ? 1 : 0));
      setMessage(`Banked! Now Player ${currentPlayer === 0 ? 2 : 1}'s turn.`);
    }
  };

  const reset = () => {
    setPlayers([
      { totalScore: 0, turnScore: 0 },
      { totalScore: 0, turnScore: 0 },
    ]);
    setCurrentPlayer(0);
    setDiceValue(null);
    setWinner(null);
    setMessage("Roll the dice! Get to 100 first.");
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <h2 className="font-display font-bold text-xl">🎲 Greedy Dice</h2>
      <p className="text-muted-foreground text-sm font-body text-center">
        {message}
      </p>

      {/* Scoreboard */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {players.map((p, i) => (
          <div
            key={i === 0 ? "player-score-1" : "player-score-2"}
            className={`rounded-2xl p-3 text-center transition-all ${
              currentPlayer === i && winner === null
                ? "bg-primary/20 border-2 border-primary"
                : "bg-muted border border-border"
            }`}
          >
            <div className="text-sm font-body text-muted-foreground">
              Player {i + 1}
            </div>
            <div className="text-3xl font-display font-black">
              {p.totalScore}
            </div>
            <div className="text-xs text-accent font-body mt-1">
              +{p.turnScore} this turn
            </div>
            {winner === i && (
              <div className="text-yellow-400 text-lg mt-1">🏆</div>
            )}
          </div>
        ))}
      </div>

      {/* Progress bars */}
      <div className="w-full max-w-xs space-y-2">
        {players.map((p, i) => (
          <div
            key={i === 0 ? "player-progress-1" : "player-progress-2"}
            className="space-y-1"
          >
            <div className="flex justify-between text-xs font-body text-muted-foreground">
              <span>P{i + 1}</span>
              <span>
                {p.totalScore}/{TARGET}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((p.totalScore / TARGET) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Dice */}
      <AnimatePresence mode="wait">
        <motion.div
          key={diceValue ?? "empty"}
          initial={{ rotateY: 0, scale: 0.5 }}
          animate={{ rotateY: rolling ? 360 : 0, scale: 1 }}
          transition={{ duration: 0.15 }}
          className="text-8xl select-none"
        >
          {diceValue !== null ? DICE_FACES[diceValue - 1] : "🎲"}
        </motion.div>
      </AnimatePresence>

      {winner !== null ? (
        <Button
          onClick={reset}
          className="gradient-primary border-0 text-white font-display px-8"
        >
          Play Again
        </Button>
      ) : (
        <div className="flex gap-3">
          <Button
            onClick={rollDice}
            disabled={rolling}
            className="gradient-primary border-0 text-white font-display px-6"
            data-ocid="game.greedy_button"
          >
            {rolling ? "Rolling..." : "🎲 Roll"}
          </Button>
          <Button
            onClick={hold}
            disabled={rolling || players[currentPlayer].turnScore === 0}
            variant="outline"
            className="border-border font-display px-6"
          >
            🛑 Hold ({players[currentPlayer].turnScore})
          </Button>
        </div>
      )}
    </div>
  );
}
