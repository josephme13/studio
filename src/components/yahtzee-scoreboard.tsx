

'use client';

import { useState, useMemo, useEffect } from 'react';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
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
    DialogClose,
  } from '@/components/ui/dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Plus,
  Trash2,
  Users,
  RotateCcw,
  Trophy,
  LayoutGrid,
  Save,
  FolderOpen
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, orderBy, Timestamp, deleteDoc } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';


type ScoreCategory = 
  | 'aces' | 'twos' | 'threes' | 'fours' | 'fives' | 'sixes'
  | 'threeOfAKind' | 'fourOfAKind' | 'fullHouse' | 'smallStraight'
  | 'largeStraight' | 'yahtzee' | 'chance';

type Player = {
  id: number;
  name: string;
  scores: { [key in ScoreCategory]?: number };
  yahtzeeBonuses: number;
};

type SavedGame = {
    id: string;
    name: string;
    players: Player[];
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

const UPPER_SECTION: ScoreCategory[] = ['aces', 'twos', 'threes', 'fours', 'fives', 'sixes'];
const LOWER_SECTION: ScoreCategory[] = ['threeOfAKind', 'fourOfAKind', 'fullHouse', 'smallStraight', 'largeStraight', 'yahtzee', 'chance'];
const CATEGORY_LABELS: Record<ScoreCategory, string> = {
  aces: 'Aces',
  twos: 'Twos',
  threes: 'Threes',
  fours: 'Fours',
  fives: 'Fives',
  sixes: 'Sixes',
  threeOfAKind: '3 of a Kind',
  fourOfAKind: '4 of a Kind',
  fullHouse: 'Full House',
  smallStraight: 'Small Straight',
  largeStraight: 'Large Straight',
  yahtzee: 'Yahtzee',
  chance: 'Chance',
};

const calculateScores = (player: Player) => {
    const upperScore = UPPER_SECTION.reduce((sum, cat) => sum + (player.scores[cat] ?? 0), 0);
    const upperBonus = upperScore >= 63 ? 35 : 0;
    const upperTotal = upperScore + upperBonus;

    const yahtzeeScore = player.scores.yahtzee ?? 0;
    const yahtzeeBonus = player.yahtzeeBonuses * 100;
    
    const lowerScore = LOWER_SECTION.reduce((sum, cat) => sum + (player.scores[cat] ?? 0), 0);
    const lowerTotal = lowerScore + yahtzeeBonus;

    const grandTotal = upperTotal + lowerTotal;

    return { upperScore, upperBonus, upperTotal, lowerTotal, grandTotal };
};

export function YahtzeeScoreboard() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [winners, setWinners] = useState<Player[]>([]);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadGameId = searchParams.get('load');

  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [gameName, setGameName] = useState(`Yahtzee - ${new Date().toLocaleDateString()}`);

  const savedGamesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, `users/${user.uid}/yahtzee-games`),
        orderBy('updatedAt', 'desc')
    );
  }, [user, firestore]);

  const { data: savedGames } = useCollection<SavedGame>(savedGamesQuery);

  const gameToLoadRef = useMemoFirebase(() => {
    if (!firestore || !user || !loadGameId) return null;
    return doc(firestore, `users/${user.uid}/yahtzee-games`, loadGameId);
  }, [firestore, user, loadGameId]);

  const { data: gameToLoad, isLoading: isGameLoading } = useDoc<SavedGame>(gameToLoadRef);

  useEffect(() => {
    if (gameToLoad) {
      handleLoadGame(gameToLoad, false); // Don't show toast on direct load
      router.replace('/play/yahtzee');
    }
  }, [gameToLoad]);

  const handleAddPlayer = () => {
    if (newPlayerName.trim() === '') return;
    const newPlayer: Player = {
      id: Date.now(),
      name: newPlayerName.trim(),
      scores: {},
      yahtzeeBonuses: 0,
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
    setGameName(`Yahtzee - ${new Date().toLocaleDateString()}`);
    setCurrentGameId(null);
  };
  
  const handleScoreUpdate = (playerId: number, category: ScoreCategory, score: number) => {
    setPlayers(players.map(p => {
        if (p.id === playerId) {
            // Cannot change a score once set
            if (p.scores[category] !== undefined) return p;
            return { ...p, scores: { ...p.scores, [category]: score } };
        }
        return p;
    }));
  };

  const handleYahtzeeBonus = (playerId: number) => {
    setPlayers(players.map(p => {
        if (p.id === playerId) {
            if (p.scores.yahtzee !== 50) {
                toast({ title: "Invalid Bonus", description: "You must score a Yahtzee first.", variant: "destructive" });
                return p;
            }
            return { ...p, yahtzeeBonuses: p.yahtzeeBonuses + 1 };
        }
        return p;
    }));
  };

  const handleResetGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setPlayers([]);
    setWinners([]);
    setCurrentGameId(null);
    setGameName(`Yahtzee - ${new Date().toLocaleDateString()}`);
  };

  const handleSaveGame = async () => {
    if (!user || !firestore) {
      toast({ title: "Please sign in to save games.", variant: "destructive" });
      return;
    }
  
    const id = currentGameId || doc(collection(firestore, `users/${user.uid}/yahtzee-games`)).id;
    if (!currentGameId) {
        setCurrentGameId(id);
    }
    
    const gameData = {
      id: id,
      name: gameName,
      players,
      updatedAt: serverTimestamp(),
      createdAt: currentGameId ? undefined : serverTimestamp(),
    };
  
    try {
      await setDoc(doc(firestore, `users/${user.uid}/yahtzee-games`, id), gameData, { merge: true });
      toast({ title: "Game Saved!", description: "Your progress has been saved." });
    } catch (error) {
      console.error("Error saving game: ", error);
      toast({ title: "Error", description: "Could not save the game.", variant: "destructive" });
    }
  };

  const handleLoadGame = (game: SavedGame, showToast = true) => {
    setPlayers(game.players);
    setCurrentGameId(game.id);
    setGameName(game.name);
    setIsGameStarted(true);
    setIsGameOver(false);
    setWinners([]);
    if(showToast) {
        toast({ title: "Game Loaded", description: `Resuming "${game.name}".`});
    }
  };

  const isGameFinished = useMemo(() => {
    if (players.length === 0) return false;
    // Game is over when every player has filled all 13 categories
    return players.every(p => Object.keys(p.scores).length === 13);
  }, [players]);

  const handleEndGame = () => {
    const finalScores = players.map(p => ({ ...p, finalScore: calculateScores(p).grandTotal }));
    const maxScore = Math.max(...finalScores.map(p => p.finalScore));
    const gameWinners = finalScores.filter(p => p.finalScore === maxScore);
    setWinners(gameWinners);
    setIsGameOver(true);
    if (currentGameId && user && firestore) {
        deleteDoc(doc(firestore, `users/${user.uid}/yahtzee-games`, currentGameId));
    }
  };

  if (!isGameStarted) {
    return (
      <div className="space-y-8 max-w-2xl mx-auto">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">
            Yahtzee Scorecard
          </h1>
          <p className="text-muted-foreground mt-2">
            Add players to begin your game.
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
                                <DialogClose asChild>
                                  <Button onClick={() => handleLoadGame(game)}>Load</Button>
                                </DialogClose>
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

  if (isGameOver) {
    return (
        <div className="space-y-8 max-w-4xl mx-auto text-center">
             <header className="space-y-4">
                 <Trophy className="mx-auto h-24 w-24 text-yellow-400" />
                 <h1 className="font-headline text-5xl font-bold text-primary">YAHTZEE!</h1>
                 <p className="text-2xl text-muted-foreground">Congratulations to the winner(s)!</p>
                 <p className="font-headline text-4xl font-bold">
                     {winners.map(w => w.name).join(' & ')}
                 </p>
             </header>
             <Button onClick={handleResetGame} size="lg">
                 <RotateCcw className="mr-2" /> Play Again
             </Button>
         </div>
     )
  }

  const EndGameDialog = () => (
    <AlertDialog>
        <AlertDialogTrigger asChild>
            <Button variant="destructive">End Game</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to end the game?</AlertDialogTitle>
                <AlertDialogDescription>
                    You can save your progress if you want to resume later.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetGame} className={cn(buttonVariants({variant: 'destructive'}))}>
                    Exit Without Saving
                </AlertDialogAction>
                <AlertDialogAction onClick={() => {
                    handleSaveGame();
                    handleResetGame();
                }} disabled={!user}>
                    Save and Exit
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="w-full sm:w-auto">
          <h1 className="font-headline text-4xl font-bold text-primary flex items-center gap-2">
            <LayoutGrid /> Yahtzee
          </h1>
          <p className="text-muted-foreground">
            Click a cell to enter a score.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
            <EndGameDialog />
            <Button onClick={handleSaveGame} disabled={!user}><Save className="mr-2"/>{currentGameId ? "Save" : "Save As"}</Button>
            {isGameFinished && <Button onClick={handleEndGame}>Finish Game & See Winner</Button>}
        </div>
      </header>

      <div className="overflow-x-auto">
        <Table className="min-w-max border">
          <TableHeader>
            <TableRow>
              <TableHead className="sticky left-0 bg-background border-r min-w-[150px]">Category</TableHead>
              {players.map(p => <TableHead key={p.id} className="text-center">{p.name}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {UPPER_SECTION.map(cat => (
              <TableRow key={cat}>
                <TableCell className="sticky left-0 bg-background border-r font-medium">{CATEGORY_LABELS[cat]}</TableCell>
                {players.map(p => (
                  <ScoreCell 
                    key={p.id}
                    score={p.scores[cat]}
                    onSubmit={(score) => handleScoreUpdate(p.id, cat, score)}
                  />
                ))}
              </TableRow>
            ))}
            <TableRow className="bg-secondary/50 font-bold">
                <TableCell className="sticky left-0 bg-secondary/50 border-r">Upper Subtotal</TableCell>
                {players.map(p => <TableCell key={p.id} className="text-center">{calculateScores(p).upperScore}</TableCell>)}
            </TableRow>
             <TableRow className="bg-secondary/50 font-bold">
                <TableCell className="sticky left-0 bg-secondary/50 border-r">Bonus (if ≥ 63)</TableCell>
                {players.map(p => <TableCell key={p.id} className="text-center">{calculateScores(p).upperBonus}</TableCell>)}
            </TableRow>
             <TableRow className="bg-primary/20 font-bold text-lg">
                <TableCell className="sticky left-0 bg-primary/20 border-r">Upper Total</TableCell>
                {players.map(p => <TableCell key={p.id} className="text-center">{calculateScores(p).upperTotal}</TableCell>)}
            </TableRow>
            {LOWER_SECTION.map(cat => (
              <TableRow key={cat}>
                <TableCell className="sticky left-0 bg-background border-r font-medium">{CATEGORY_LABELS[cat]}</TableCell>
                {players.map(p => (
                  <ScoreCell 
                    key={p.id}
                    score={p.scores[cat]}
                    onSubmit={(score) => handleScoreUpdate(p.id, cat, score)}
                    isYahtzee={cat === 'yahtzee'}
                  />
                ))}
              </TableRow>
            ))}
            <TableRow className="bg-secondary/50 font-bold">
                <TableCell className="sticky left-0 bg-secondary/50 border-r">Yahtzee Bonus</TableCell>
                {players.map(p => 
                    <TableCell key={p.id} className="text-center">
                        <div className="flex items-center justify-center gap-2">
                             {p.yahtzeeBonuses * 100}
                             <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleYahtzeeBonus(p.id)}>
                                <Plus/>
                             </Button>
                        </div>
                    </TableCell>
                )}
            </TableRow>
             <TableRow className="bg-primary/20 font-bold text-lg">
                <TableCell className="sticky left-0 bg-primary/20 border-r">Grand Total</TableCell>
                {players.map(p => <TableCell key={p.id} className="text-center">{calculateScores(p).grandTotal}</TableCell>)}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


function ScoreCell({ score, onSubmit, isYahtzee = false }: { score?: number; onSubmit: (score: number) => void; isYahtzee?: boolean }) {
    const [isEditing, setIsEditing] = useState(false);
    const [value, setValue] = useState('');
    
    const handleSubmit = () => {
        const scoreNum = parseInt(value, 10);
        if (!isNaN(scoreNum)) {
            onSubmit(scoreNum);
        }
        setIsEditing(false);
        setValue('');
    };

    const handleQuickScore = (score: number) => {
        onSubmit(score);
        setIsEditing(false);
    };

    if (score !== undefined) {
        return <TableCell className="text-center font-medium text-lg">{score}</TableCell>;
    }

    return (
        <TableCell className="text-center p-1">
            <Popover open={isEditing} onOpenChange={setIsEditing}>
                <PopoverTrigger asChild>
                    <button className="h-12 w-full text-muted-foreground hover:bg-accent rounded-md">
                        -
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-2">
                    <div className="flex flex-col gap-2">
                        <p className="font-bold text-center">Enter Score</p>
                        <Input
                            type="number"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            autoFocus
                        />
                        <Button onClick={handleSubmit}>Set Score</Button>
                        <Button onClick={() => handleQuickScore(0)} variant="outline">Cross Out (0)</Button>
                        {isYahtzee && <Button onClick={() => handleQuickScore(50)} variant="secondary">Yahtzee! (50)</Button>}
                    </div>
                </PopoverContent>
            </Popover>
        </TableCell>
    )
}
