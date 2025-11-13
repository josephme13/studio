
'use client';

import { useState }from 'react';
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
  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from '@/components/ui/dialog';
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
  Save,
  FolderOpen,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, orderBy, Timestamp } from 'firebase/firestore';


type Player = {
  id: number;
  name: string;
  phase: number;
  score: number;
  roundScore: number;
  completedPhaseThisRound: boolean;
};

type SavedGame = {
    id: string;
    name: string;
    players: Player[];
    round: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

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
  const [round, setRound] = useState(1);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [gameName, setGameName] = useState(`Phase 10 - ${new Date().toLocaleDateString()}`);

  const savedGamesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, `users/${user.uid}/phase10-games`),
        orderBy('updatedAt', 'desc')
    );
  }, [user, firestore]);

  const { data: savedGames } = useCollection<SavedGame>(savedGamesQuery);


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
    const finishers = players.filter(p => p.phase === 10 && p.completedPhaseThisRound);
    if (finishers.length > 0) {
        const updatedPlayersWithFinalScore = players.map(p => ({
            ...p,
            score: p.score + p.roundScore,
        }));
        const finalFinishers = updatedPlayersWithFinalScore.filter(p => p.phase === 10 && p.completedPhaseThisRound);
        const minScore = Math.min(...finalFinishers.map(f => f.score));
        const finalWinner = finalFinishers.find(f => f.score === minScore) || finalFinishers[0];
        
        setWinner(finalWinner);
        setPlayers(updatedPlayersWithFinalScore);
        setIsGameOver(true);
        return;
    }

    const updatedPlayers = players.map((p) => {
      let newPhase = p.phase;
      if (p.completedPhaseThisRound) {
        newPhase = p.phase + 1;
      }
      return {
        ...p,
        score: p.score + p.roundScore,
        phase: newPhase,
        roundScore: 0,
        completedPhaseThisRound: false,
      };
    });
    
    setPlayers(updatedPlayers);
    setRound(round + 1);
  };

  const handleResetGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setPlayers([]);
    setWinner(null);
    setRound(1);
    setCurrentGameId(null);
    setGameName(`Phase 10 - ${new Date().toLocaleDateString()}`);
  };

  const handleSaveGame = async () => {
    if (!user || !firestore) {
      toast({ title: "Please sign in to save games.", variant: "destructive" });
      return;
    }

    const id = currentGameId || doc(collection(firestore, `users/${user.uid}/phase10-games`)).id;
    if (!currentGameId) {
        setCurrentGameId(id);
    }
    
    const gameData = {
      name: gameName,
      players,
      round,
      updatedAt: serverTimestamp(),
      createdAt: currentGameId ? undefined : serverTimestamp(), // Only set on first save
    };

    try {
      await setDoc(doc(firestore, `users/${user.uid}/phase10-games`, id), gameData, { merge: true });
      toast({ title: "Game Saved!", description: "Your progress has been saved." });
    } catch (error) {
      console.error("Error saving game: ", error);
      toast({ title: "Error", description: "Could not save the game.", variant: "destructive" });
    }
  };

  const handleLoadGame = (game: SavedGame) => {
    setPlayers(game.players);
    setRound(game.round);
    setCurrentGameId(game.id);
    setGameName(game.name);
    setIsGameStarted(true);
    setIsGameOver(false);
    setWinner(null);
    toast({ title: "Game Loaded", description: `Resuming "${game.name}".`});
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
                                    <TableCell>{p.phase > 10 ? 10 : p.phase}</TableCell>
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
            Add players or load a saved game to begin.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Load Saved Game</CardTitle>
          </CardHeader>
          <CardContent>
             <Dialog>
                <DialogTrigger asChild>
                    <Button className="w-full" variant="outline" disabled={!user}>
                        <FolderOpen className="mr-2"/>
                        {user ? "Choose a Game to Resume" : "Sign in to Load Games"}
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Your Saved Games</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                        {savedGames && savedGames.length > 0 ? savedGames.map(game => (
                           <div key={game.id} className="flex justify-between items-center bg-secondary p-2 rounded-md">
                                <div>
                                    <p className="font-semibold">{game.name}</p>
                                    <p className="text-sm text-muted-foreground">Last saved: {new Date(game.updatedAt.seconds * 1000).toLocaleString()}</p>
                                </div>
                                <DialogTrigger asChild>
                                  <Button onClick={() => handleLoadGame(game)}>Load</Button>
                                </DialogTrigger>
                           </div>
                        )) : (
                            <p>No saved games found.</p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users />
              New Game Setup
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
      <header className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="w-full sm:w-auto">
            <Label htmlFor="game-name">Game Name</Label>
            <Input id="game-name" value={gameName} onChange={(e) => setGameName(e.target.value)} className="text-lg font-bold"/>
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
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
            <Button onClick={handleSaveGame} disabled={!user}><Save className="mr-2"/>{currentGameId ? "Save" : "Save As"}</Button>
        </div>
      </header>
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="font-headline text-4xl font-bold text-primary">
            Round {round}
          </h1>
          <p className="text-muted-foreground">
            Enter scores and mark completed phases.
          </p>
        </div>
        <Button onClick={handleNextRound}>
            Next Round <ArrowRight className="ml-2" />
        </Button>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {players.map(player => (
          <Card key={player.id} className="flex flex-col">
              <CardHeader>
                  <CardTitle>{player.name}</CardTitle>
                  <CardDescription>Total Score: {player.score}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 flex-grow">
                  <div className="rounded-md bg-secondary p-4 text-center">
                    <Label className="text-sm text-muted-foreground">Current Phase</Label>
                    <p className="font-bold text-lg text-primary">Phase {player.phase}</p>
                    <p className="text-sm">{PHASES[player.phase - 1]}</p>
                  </div>

                   <Separator />

                  <div className="space-y-2">
                      <Label htmlFor={`score-${player.id}`}>Round Score</Label>
                      <Input
                        id={`score-${player.id}`}
                        type="number"
                        inputMode="numeric" 
                        pattern="[0-9]*"
                        placeholder="Enter points..."
                        value={player.roundScore === 0 ? '' : player.roundScore}
                        onChange={(e) => handleScoreChange(player.id, parseInt(e.target.value) || 0)}
                      />
                  </div>
              </CardContent>
              <CardFooter>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id={`phase-complete-${player.id}`}
                        checked={player.completedPhaseThisRound}
                        onCheckedChange={(checked) => handlePhaseCompleteChange(player.id, checked as boolean)}
                    />
                    <Label htmlFor={`phase-complete-${player.id}`}>Completed Phase {player.phase}?</Label>
                  </div>
              </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
