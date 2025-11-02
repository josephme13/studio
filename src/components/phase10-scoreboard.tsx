
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Plus,
  Trash2,
  Users,
  ArrowRight,
  RotateCcw,
  Trophy,
  Info,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Player = {
  id: number;
  name: string;
  phase: number;
  score: number;
  roundScore: number;
  completedPhaseThisRound: boolean;
};

const PHASES = [
  '2 sets of 3',
  '1 set of 3 + 1 run of 4',
  '1 set of 4 + 1 run of 4',
  '1 run of 7',
  '1 run of 8',
  '1 run of 9',
  '2 sets of 4',
  '7 cards of one color',
  '1 set of 5 + 1 set of 2',
  '1 set of 5 + 1 set of 3',
];

export function Phase10Scoreboard() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const { toast } = useToast();

  const handleAddPlayer = () => {
    if (newPlayerName.trim() === '') return;
    const newPlayer: Player = {
      id: Date.now(),
      name: newPlayerName.trim(),
      phase: 1,
      score: 0,
      roundScore: 0,
      completedPhaseThisRound: false,
    };
    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (id: number) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  const handleStartGame = () => {
    if (players.length === 0) {
      toast({
        title: 'Add Players',
        description: 'You need at least one player to start.',
        variant: 'destructive',
      });
      return;
    }
    setIsGameStarted(true);
  };

  const handleScoreChange = (id: number, score: number) => {
    setPlayers(
      players.map((p) =>
        p.id === id ? { ...p, roundScore: isNaN(score) ? 0 : score } : p
      )
    );
  };

  const handlePhaseCompleteChange = (id: number, completed: boolean) => {
    setPlayers(
      players.map((p) =>
        p.id === id ? { ...p, completedPhaseThisRound: completed } : p
      )
    );
  };

  const handleNextRound = () => {
    const updatedPlayers = players.map((p) => {
      let newPhase = p.phase;
      if (p.completedPhaseThisRound) {
        newPhase = p.phase < 10 ? p.phase + 1 : 10;
      }
      return {
        ...p,
        score: p.score + p.roundScore,
        phase: newPhase,
        roundScore: 0,
        completedPhaseThisRound: false,
      };
    });

    const potentialWinner = updatedPlayers.find((p) => p.phase === 10 && p.completedPhaseThisRound);
    if(potentialWinner) {
        // Find who has the lowest score among those who finished
        const finishers = updatedPlayers.filter(p => p.phase === 10);
        const minScore = Math.min(...finishers.map(f => f.score));
        const finalWinner = finishers.find(f => f.score === minScore) || finishers[0];
        setWinner(finalWinner);
        setIsGameOver(true);
    }
    
    setPlayers(updatedPlayers);
  };

  const handleResetGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setPlayers([]);
    setWinner(null);
  };

  if (isGameOver && winner) {
    return (
       <div className="space-y-8 max-w-4xl mx-auto text-center">
            <header className="space-y-4">
                <Trophy className="mx-auto h-24 w-24 text-yellow-400" />
                <h1 className="font-headline text-5xl font-bold text-primary">We have a winner!</h1>
                <p className="text-2xl text-muted-foreground">Congratulations</p>
                <p className="font-headline text-4xl font-bold">{winner.name}</p>
            </header>

            <Card>
                <CardHeader>
                    <CardTitle>Final Scores</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Player</TableHead>
                                <TableHead>Final Phase</TableHead>
                                <TableHead className="text-right">Final Score</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {players.sort((a,b) => b.phase - a.phase || a.score - b.score).map(p => (
                                 <TableRow key={p.id}>
                                    <TableCell>{p.name}</TableCell>
                                    <TableCell>{p.phase}</TableCell>
                                    <TableCell className="text-right">{p.score}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Button onClick={handleResetGame} size="lg">
                <RotateCcw className="mr-2" /> New Game
            </Button>
        </div>
    )
  }

  if (!isGameStarted) {
    return (
      <div className="space-y-8 max-w-2xl mx-auto">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">
            Phase 10 Scorecard
          </h1>
          <p className="text-muted-foreground mt-2">
            Add players to begin tracking your game.
          </p>
        </header>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users />
              Player Setup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex w-full items-center space-x-2">
              <Input
                type="text"
                placeholder="Enter player name"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
              />
              <Button onClick={handleAddPlayer}>
                <Plus className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
            <ul className="mt-4 space-y-2">
              {players.map((player) => (
                <li
                  key={player.id}
                  className="flex items-center justify-between rounded-md bg-secondary p-2"
                >
                  <span className="font-medium">{player.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemovePlayer(player.id)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleStartGame}
              className="w-full"
              size="lg"
              disabled={players.length === 0}
            >
              Start Game
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="font-headline text-4xl font-bold text-primary">
            Phase 10 Tracker
          </h1>
          <p className="text-muted-foreground">
            Enter scores for the round and mark who completed their phase.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon">
                  <Info />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Phase 10 Phases</AlertDialogTitle>
                  <AlertDialogDescription>
                    A list of all 10 phases in the game.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <ol className="list-decimal list-inside space-y-2">
                  {PHASES.map((phase, index) => (
                    <li key={index}>
                      <span className="font-semibold">Phase {index + 1}:</span> {phase}
                    </li>
                  ))}
                </ol>
                <AlertDialogCancel>Close</AlertDialogCancel>
              </AlertDialogContent>
            </AlertDialog>
            <Button onClick={handleResetGame} variant="destructive">End Game</Button>
            <Button onClick={handleNextRound}>
                Next Round <ArrowRight className="ml-2" />
            </Button>
        </div>
      </header>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Player</TableHead>
                <TableHead>Current Phase</TableHead>
                <TableHead>Total Score</TableHead>
                <TableHead className="w-[150px]">Round Score</TableHead>
                <TableHead className="text-center">Phase Met?</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.map((player) => (
                <TableRow key={player.id}>
                  <TableCell className="font-medium">{player.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold">Phase {player.phase}</span>
                      <span className="text-xs text-muted-foreground">{PHASES[player.phase - 1]}</span>
                    </div>
                  </TableCell>
                  <TableCell>{player.score}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={player.roundScore}
                      onChange={(e) => handleScoreChange(player.id, parseInt(e.target.value))}
                      className="w-24"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox
                        checked={player.completedPhaseThisRound}
                        onCheckedChange={(checked) => handlePhaseCompleteChange(player.id, checked as boolean)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
