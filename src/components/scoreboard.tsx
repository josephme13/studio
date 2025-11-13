
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose
  } from '@/components/ui/dialog';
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
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Trash2,
  Users,
  Minus,
  Trophy,
  ArrowRight,
  ArrowLeft,
  PartyPopper,
  RotateCcw,
  User,
  Crown,
  Cat,
  Dog,
  Ghost,
  Heart,
  Rocket,
  Star,
  Zap,
  Save,
  FolderOpen
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { useUser, useFirestore, addDocumentNonBlocking, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, serverTimestamp, query, orderBy, Timestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Label } from '@/components/ui/label';
import { useRouter, useSearchParams } from 'next/navigation';

const avatars = [
  { name: 'User', icon: <User /> },
  { name: 'Crown', icon: <Crown /> },
  { name: 'Cat', icon: <Cat /> },
  { name: 'Dog', icon: <Dog /> },
  { name: 'Ghost', icon: <Ghost /> },
  { name: 'Heart', icon: <Heart /> },
  { name: 'Rocket', icon: <Rocket /> },
  { name: 'Star', icon: <Star /> },
];

const colors = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-orange-500',
];

type Player = {
  id: number;
  name: string;
  scores: number[];
  avatar: string;
  color: string;
  score: number; // for by-total
  currentRoundScore: number; // for by-total
};

type SavedGameState = {
    id: string;
    name: string;
    players: Player[];
    gameType: 'by-round' | 'by-total';
    numRounds?: number;
    targetScore?: number;
    currentRound: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

type HighScore = {
  name: string;
  score: number;
};

type ScoreboardProps = {
  gameType: 'by-round' | 'by-total';
};

export function Scoreboard({ gameType }: ScoreboardProps) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0].name);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [numRounds, setNumRounds] = useState(10);
  const [currentRound, setCurrentRound] = useState(1);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadGameId = searchParams.get('load');

  const [overallHighScore, setOverallHighScore] = useState<HighScore | null>(null);
  const [playerHighScores, setPlayerHighScores] = useState<Record<string, number>>({});
  
  const [targetScore, setTargetScore] = useState(500);
  const [winner, setWinner] = useState<Player | null>(null);
  
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [gameName, setGameName] = useState(`${gameType === 'by-round' ? 'Round Game' : 'Points Game'} - ${new Date().toLocaleDateString()}`);

  const savedGamesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, `users/${user.uid}/game-states`),
        orderBy('updatedAt', 'desc')
    );
  }, [user, firestore]);

  const { data: savedGames } = useCollection<SavedGameState>(savedGamesQuery);
  const filteredSavedGames = savedGames?.filter(g => g.gameType === gameType);

  const gameToLoadRef = useMemoFirebase(() => {
    if (!firestore || !user || !loadGameId) return null;
    return doc(firestore, `users/${user.uid}/game-states`, loadGameId);
  }, [firestore, user, loadGameId]);

  const { data: gameToLoad, isLoading: isGameLoading } = useDoc<SavedGameState>(gameToLoadRef);

  useEffect(() => {
    if (gameToLoad) {
      handleLoadGame(gameToLoad, false); // Don't show toast on direct load
      router.replace(gameType === 'by-round' ? '/play/by-round' : '/play/by-total');
    }
  }, [gameToLoad]);

  useEffect(() => {
    if (!user) return;
    const highScoreType = gameType === 'by-round' ? `_${user.uid}` : `_total_${user.uid}`;
    try {
      const storedOverallHighScore = localStorage.getItem(`overallHighScore${highScoreType}`);
      if (storedOverallHighScore) {
        setOverallHighScore(JSON.parse(storedOverallHighScore));
      }
      const storedPlayerHighScores = localStorage.getItem(`playerHighScores${highScoreType}`);
      if (storedPlayerHighScores) {
        setPlayerHighScores(JSON.parse(storedPlayerHighScores));
      }
    } catch (error) {
      console.error("Failed to read from localStorage", error);
    }
  }, [user, gameType]);

  const handleAddPlayer = () => {
    if (newPlayerName.trim() !== '') {
      const newPlayer: Player = {
        id: Date.now(),
        name: newPlayerName.trim(),
        scores: Array(numRounds).fill(0),
        avatar: selectedAvatar,
        color: selectedColor,
        score: 0,
        currentRoundScore: 0
      };
      setPlayers([...players, newPlayer]);
      setNewPlayerName('');
    }
  };

  const handleRemovePlayer = (playerId: number) => {
    setPlayers(players.filter((p) => p.id !== playerId));
  };

  const handleStartGame = () => {
    if (players.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Players',
        description: 'Please add at least one player to start the game.',
      });
      return;
    }
    if (gameType === 'by-round' && numRounds <= 0) {
        toast({
            variant: 'destructive',
            title: 'Invalid Rounds',
            description: 'Please set a positive number of rounds.',
        });
        return;
    }
     if (gameType === 'by-total' && targetScore <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Target Score',
        description: 'Please set a positive target score.',
      });
      return;
    }
    
    setPlayers(players.map(p => ({
        ...p, 
        scores: Array(numRounds).fill(0),
        score: 0,
        currentRoundScore: 0
    })));
    setCurrentRound(1);
    setIsGameStarted(true);
    setIsGameOver(false);
    setWinner(null);
    setCurrentGameId(null);
    setGameName(`${gameType === 'by-round' ? 'Round Game' : 'Points Game'} - ${new Date().toLocaleDateString()}`);
  };
  
  const handleScoreChange = (playerIndex: number, amount: number) => {
    const newPlayers = [...players];
    if (gameType === 'by-round') {
        const newScore = newPlayers[playerIndex].scores[currentRound - 1] + amount;
        newPlayers[playerIndex].scores[currentRound - 1] = newScore;
    } else { // by-total
        const newRoundScore = newPlayers[playerIndex].currentRoundScore + amount;
        newPlayers[playerIndex].currentRoundScore = newRoundScore;
    }
    setPlayers(newPlayers);
  };

  const handleNextRound = () => {
    if (gameType === 'by-round') {
        if (currentRound < numRounds) {
            setCurrentRound(currentRound + 1);
        }
    } else { // by-total
        const newPlayers = players.map(p => ({
            ...p,
            score: p.score + p.currentRoundScore,
            currentRoundScore: 0
        }));
        setPlayers(newPlayers);
        setCurrentRound(currentRound + 1);
        checkWinner(newPlayers);
    }
  };

  const handlePreviousRound = () => {
    if (currentRound > 1) {
      setCurrentRound(currentRound - 1);
    }
  };
  
  const handleResetGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setPlayers([]);
    setCurrentRound(1);
    setNumRounds(10);
    setTargetScore(500);
    setWinner(null);
    setCurrentGameId(null);
    setGameName(`${gameType === 'by-round' ? 'Round Game' : 'Points Game'} - ${new Date().toLocaleDateString()}`);
  }

  const checkWinner = (currentPlayers: Player[]) => {
    const potentialWinner = currentPlayers.find(p => p.score >= targetScore);
    if (potentialWinner) {
      const maxScore = Math.max(...currentPlayers.map(p => p.score));
      const actualWinners = currentPlayers.filter(p => p.score === maxScore);
      handleFinishGame(actualWinners);
    }
  }

  const handleFinishGame = (finalWinners: Player[]) => {
     if (user && firestore) {
      const gameData = {
        userId: user.uid,
        createdAt: serverTimestamp(),
        gameType: gameType,
        numRounds: gameType === 'by-round' ? numRounds : currentRound,
        targetScore: gameType === 'by-total' ? targetScore : null,
        players: players.map(p => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            color: p.color,
            scores: gameType === 'by-round' ? p.scores : [p.score + p.currentRoundScore] // Simplify for history
        })),
      };
      const gamesCollectionRef = collection(firestore, `users/${user.uid}/games`);
      addDocumentNonBlocking(gamesCollectionRef, gameData);
      
      // Delete the saved game state if it exists
      if (currentGameId) {
        deleteDoc(doc(firestore, `users/${user.uid}/game-states`, currentGameId));
      }

      toast({
        title: 'Game Finished & Saved!',
        description: 'Your game has been saved to your history.'
      });
    }

    const highScoreType = gameType === 'by-round' ? `_${user?.uid}` : `_total_${user?.uid}`;
    const newPlayerHighScores = {...playerHighScores};
    let newOverallHighScore = overallHighScore ? {...overallHighScore} : null;

    const currentTotals = players.map(player => 
        gameType === 'by-round'
        ? player.scores.reduce((sum, score) => sum + score, 0)
        : player.score + player.currentRoundScore
    );

    players.forEach((player, index) => {
      const total = currentTotals[index];
      if (!newPlayerHighScores[player.name] || total > newPlayerHighScores[player.name]) {
        newPlayerHighScores[player.name] = total;
      }
      if (!newOverallHighScore || total > newOverallHighScore.score) {
        newOverallHighScore = { name: player.name, score: total };
      }
    });

    if (user) {
      try {
        localStorage.setItem(`playerHighScores${highScoreType}`, JSON.stringify(newPlayerHighScores));
        if (newOverallHighScore) {
          localStorage.setItem(`overallHighScore${highScoreType}`, JSON.stringify(newOverallHighScore));
        }
      } catch (error) {
        console.error("Failed to write to localStorage", error);
      }
    }
    
    setPlayerHighScores(newPlayerHighScores);
    setOverallHighScore(newOverallHighScore);
    setIsGameOver(true);
    setWinner(finalWinners[0]); // For single winner display logic
  }

  const handleSaveGame = async () => {
    if (!user || !firestore) {
      toast({ title: "Please sign in to save games.", variant: "destructive" });
      return;
    }
  
    const id = currentGameId || doc(collection(firestore, `users/${user.uid}/game-states`)).id;
    if (!currentGameId) {
      setCurrentGameId(id);
    }
    
    const gameData: Omit<SavedGameState, 'createdAt' | 'updatedAt'> & { updatedAt: any, createdAt?: any } = {
      id,
      name: gameName,
      players,
      gameType,
      currentRound,
      updatedAt: serverTimestamp(),
    };

    if (!currentGameId) {
        gameData.createdAt = serverTimestamp();
    }
    
    if (gameType === 'by-round') {
        gameData.numRounds = numRounds;
    } else {
        gameData.targetScore = targetScore;
    }
  
    try {
      await setDoc(doc(firestore, `users/${user.uid}/game-states`, id), gameData, { merge: true });
      toast({ title: "Game Saved!", description: "Your progress has been saved." });
    } catch (error) {
      console.error("Error saving game: ", error);
      toast({ title: "Error", description: "Could not save the game.", variant: "destructive" });
    }
  };

  const handleLoadGame = (game: SavedGameState, showToast = true) => {
    setPlayers(game.players);
    setCurrentRound(game.currentRound);
    setCurrentGameId(game.id);
    setGameName(game.name);
    if (game.gameType === 'by-round' && game.numRounds) {
        setNumRounds(game.numRounds);
    }
    if (game.gameType === 'by-total' && game.targetScore) {
        setTargetScore(game.targetScore);
    }
    setIsGameStarted(true);
    setIsGameOver(false);
    setWinner(null);
    if (showToast) {
        toast({ title: "Game Loaded", description: `Resuming "${game.name}".`});
    }
  };

  const playerTotals = players.map(player => 
    gameType === 'by-round'
        ? player.scores.reduce((sum, score) => sum + score, 0)
        : player.score
  );
  
  const getWinners = () => {
    if (players.length === 0) return [];
    const maxScore = Math.max(...playerTotals);
    if (maxScore === 0 && playerTotals.every(s => s === 0)) return [];
    return players.filter((_, index) => playerTotals[index] === maxScore);
  };

  const winners = getWinners();

  if (isGameOver) {
    return (
        <div className="space-y-8 max-w-4xl mx-auto text-center">
            <header className="space-y-4">
                <Trophy className="mx-auto h-24 w-24 text-yellow-400" />
                <h1 className="font-headline text-5xl font-bold text-primary">Game Over!</h1>
                {winners.length > 1 ? (
                    <>
                        <p className="text-2xl text-muted-foreground">It's a tie!</p>
                        <p className="font-headline text-4xl font-bold">
                            {winners.map(w => w.name).join(' & ')}
                        </p>
                    </>
                ) : winners.length === 1 ? (
                    <>
                        <p className="text-2xl text-muted-foreground">Congratulations to the winner!</p>
                        <p className="font-headline text-4xl font-bold">
                            {winners[0]?.name}
                        </p>
                    </>
                ) : (
                    <p className="text-2xl text-muted-foreground">No clear winner this time. Better luck next game!</p>
                )}
            </header>

            <Card>
                <CardHeader>
                    <CardTitle>Final Scoreboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-headline">Player</TableHead>
                                {gameType === 'by-round' && Array.from({ length: numRounds }, (_, i) => (
                                    <TableHead key={i} className="text-center font-headline">R{i + 1}</TableHead>
                                ))}
                                <TableHead className="text-right font-headline">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {players.map((player, playerIndex) => (
                                <TableRow key={player.id} className={winners.some(w => w.id === player.id) ? 'bg-primary/20' : ''}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            <Avatar className={cn('text-white', player.color)}>
                                                <AvatarFallback className="bg-transparent">
                                                  {avatars.find(a => a.name === player.avatar)?.icon}
                                                </AvatarFallback>
                                            </Avatar>
                                            {player.name}
                                        </div>
                                    </TableCell>
                                    {gameType === 'by-round' && player.scores.map((score, roundIndex) => (
                                        <TableCell key={roundIndex} className="text-center">{score}</TableCell>
                                    ))}
                                    <TableCell className="text-right font-bold text-lg text-primary">{
                                        gameType === 'by-round' ? playerTotals[playerIndex] : player.score + player.currentRoundScore
                                    }</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Button onClick={handleResetGame} size="lg">
                <RotateCcw /> New Game
            </Button>
        </div>
    );
  }
  
  if (!isGameStarted) {
    const title = gameType === 'by-round' ? "Round-Based Scorecard" : "Points-Based Scorecard";
    const description = gameType === 'by-round' ? "Set up your game and start tracking scores." : "Set up your game and race to the target score.";

    return (
      <div className="space-y-8 max-w-2xl mx-auto">
        <header className="text-center">
            <h1 className="font-headline text-5xl font-bold text-primary">{title}</h1>
            <p className="text-muted-foreground mt-2">{description}</p>
        </header>

        {user && (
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
                            {filteredSavedGames && filteredSavedGames.length > 0 ? filteredSavedGames.map(game => (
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
                                <p>No saved games found for this type.</p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
        )}

        {overallHighScore && user && (
          <Card className="bg-accent/20 border-accent">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 font-headline text-primary"><Zap /> Overall High Score</CardTitle>
              <CardDescription className="text-lg">{overallHighScore.name}: <span className="font-bold text-white">{overallHighScore.score}</span> points</CardDescription>
            </CardHeader>
          </Card>
        )}

        {!user && (
          <Card className="bg-secondary">
             <CardHeader className="text-center">
                <CardTitle>Sign In to Save Your Games</CardTitle>
                <CardDescription>
                  Create a free account to keep track of your game history and see your personal bests.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Button asChild>
                  <a href="/login">Sign In / Sign Up</a>
                </Button>
              </CardContent>
          </Card>
        )}

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users />Player Setup</CardTitle>
                <CardDescription>Add players and configure the game. {user && "Personal bests are shown for returning players."}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex w-full items-center space-x-2">
                    <Input
                      type="text"
                      placeholder="Enter player name"
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                    />
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-auto">
                                <Avatar className={cn('h-6 w-6 mr-2 text-white', selectedColor)}>
                                    <AvatarFallback className="bg-transparent">
                                        {avatars.find(a => a.name === selectedAvatar)?.icon}
                                    </AvatarFallback>
                                </Avatar>
                                Choose
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto">
                            <div className="grid grid-cols-4 gap-2 mb-4">
                                {avatars.map(avatar => (
                                    <Button key={avatar.name} variant={selectedAvatar === avatar.name ? 'default': 'outline'} size="icon" onClick={() => setSelectedAvatar(avatar.name)}>
                                        {avatar.icon}
                                    </Button>
                                ))}
                            </div>
                            <div className="grid grid-cols-8 gap-2">
                                {colors.map(color => (
                                    <Button key={color} className={cn('w-6 h-6 rounded-full p-0 border-2', selectedColor === color ? 'border-ring' : 'border-transparent')} onClick={() => setSelectedColor(color)}>
                                        <div className={cn('w-full h-full rounded-full', color)}></div>
                                    </Button>
                                ))}
                            </div>
                        </PopoverContent>
                    </Popover>
                    <Button onClick={handleAddPlayer}>
                        <Plus className="mr-2 h-4 w-4" /> Add
                    </Button>
                </div>
                 <div className="space-y-2">
                    {gameType === 'by-round' ? (
                        <>
                            <label htmlFor='numRounds' className="text-sm font-medium">Number of Rounds</label>
                            <Input
                                id="numRounds"
                                type="number"
                                value={numRounds}
                                onChange={(e) => setNumRounds(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-24"
                            />
                        </>
                    ) : (
                        <>
                            <label htmlFor='targetScore' className="text-sm font-medium">Target Score</label>
                            <Input
                                id="targetScore"
                                type="number"
                                value={targetScore}
                                onChange={(e) => setTargetScore(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="w-24"
                            />
                        </>
                    )}
                </div>
                <ul className="space-y-2">
                    {players.map(player => (
                        <li key={player.id} className="flex items-center justify-between bg-secondary p-2 rounded-md">
                            <div className="flex items-center gap-3">
                                <Avatar className={cn('h-8 w-8 text-white', player.color)}>
                                    <AvatarFallback className="bg-transparent">
                                        {avatars.find(a => a.name === player.avatar)?.icon}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{player.name}</span>
                                {user && playerHighScores[player.name] !== undefined && (
                                  <span className="text-xs text-muted-foreground">(Best: {playerHighScores[player.name]})</span>
                                )}
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleRemovePlayer(player.id)}>
                                <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </li>
                    ))}
                </ul>
            </CardContent>
            <CardFooter>
                <Button onClick={handleStartGame} className="w-full" size="lg">Start Game</Button>
            </CardFooter>
        </Card>
      </div>
    );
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
  
  if (gameType === 'by-total') {
    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                  <h1 className="font-headline text-4xl font-bold text-primary">Round {currentRound}</h1>
                  <p className="text-muted-foreground">First to {targetScore} points wins. Enter scores for this round.</p>
                </div>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                    <EndGameDialog />
                    <Button onClick={handleSaveGame} disabled={!user}><Save className="mr-2"/>{currentGameId ? "Save" : "Save As"}</Button>
                    <Button onClick={handleNextRound}>
                        Next Round <ArrowRight className="ml-2" />
                    </Button>
                </div>
              </header>
              
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.map((player, playerIndex) => (
                <Card key={player.id}>
                  <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <Avatar className={cn('h-10 w-10 text-white', player.color)}>
                          <AvatarFallback className="bg-transparent text-xl">
                            {avatars.find(a => a.name === player.avatar)?.icon}
                          </AvatarFallback>
                        </Avatar>
                        {player.name}
                      </CardTitle>
                      <CardDescription>Total Score: {player.score}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground -mt-4">Round Score:</p>
                      <div className="flex items-center justify-center gap-4">
                          <Button onClick={() => handleScoreChange(playerIndex, -1)} size="icon" variant="outline"><Minus/></Button>
                          <span className="text-4xl font-bold w-24 text-center">{player.currentRoundScore}</span>
                          <Button onClick={() => handleScoreChange(playerIndex, 1)} size="icon" variant="outline"><Plus/></Button>
                      </div>
                      <Separator/>
                       <div className="flex justify-center gap-2 flex-wrap">
                            <Button onClick={() => handleScoreChange(playerIndex, 5)} variant="secondary" size="sm">+5</Button>
                            <Button onClick={() => handleScoreChange(playerIndex, 10)} variant="secondary" size="sm">+10</Button>
                            <Button onClick={() => handleScoreChange(playerIndex, 25)} variant="secondary" size="sm">+25</Button>
                            <Button onClick={() => handleScoreChange(playerIndex, 50)} variant="secondary" size="sm">+50</Button>
                       </div>
                       <div className="flex justify-center gap-2">
                            <Input 
                                type="number"
                                placeholder="Add points"
                                className="w-32 text-center"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        const value = parseInt((e.target as HTMLInputElement).value, 10);
                                        if (!isNaN(value)) {
                                            handleScoreChange(playerIndex, value);
                                            (e.target as HTMLInputElement).value = '';
                                        }
                                    }
                                }}
                            />
                       </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
    )
  }

  // by-round game view
  return (
    <div className="space-y-6">
       <header className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="font-headline text-4xl font-bold text-primary">Round {currentRound}</h1>
            <p className="text-muted-foreground">Update scores for the current round.</p>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <EndGameDialog />
            <Button onClick={handleSaveGame} disabled={!user}><Save className="mr-2"/>{currentGameId ? "Save" : "Save As"}</Button>
            <Button onClick={handlePreviousRound} disabled={currentRound === 1} variant="outline">
              <ArrowLeft/> Previous
            </Button>
            {currentRound === numRounds ? (
                <Button onClick={() => handleFinishGame(getWinners())}>
                    <PartyPopper/> Finish Game
                </Button>
            ) : (
                <Button onClick={handleNextRound}>
                    Next <ArrowRight/>
                </Button>
            )}
          </div>
        </header>
        
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.map((player, playerIndex) => (
          <Card key={player.id}>
             <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar className={cn('h-10 w-10 text-white', player.color)}>
                    <AvatarFallback className="bg-transparent text-xl">
                      {avatars.find(a => a.name === player.avatar)?.icon}
                    </AvatarFallback>
                  </Avatar>
                  {player.name}
                </CardTitle>
                <CardDescription>Total Score: {playerTotals[playerIndex]}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
               <p className="text-sm text-muted-foreground -mt-4">Round Score:</p>
                <div className="flex items-center justify-center gap-4">
                    <Button onClick={() => handleScoreChange(playerIndex, -1)} size="icon" variant="outline"><Minus/></Button>
                    <span className="text-4xl font-bold w-24 text-center">{player.scores[currentRound-1]}</span>
                    <Button onClick={() => handleScoreChange(playerIndex, 1)} size="icon" variant="outline"><Plus/></Button>
                </div>
                <Separator/>
                 <div className="flex justify-center gap-2 flex-wrap">
                      <Button onClick={() => handleScoreChange(playerIndex, 5)} variant="secondary" size="sm">+5</Button>
                      <Button onClick={() => handleScoreChange(playerIndex, 10)} variant="secondary" size="sm">+10</Button>
                      <Button onClick={() => handleScoreChange(playerIndex, 25)} variant="secondary" size="sm">+25</Button>
                      <Button onClick={() => handleScoreChange(playerIndex, 50)} variant="secondary" size="sm">+50</Button>
                 </div>
                 <div className="flex justify-center gap-2">
                      <Input 
                          type="number"
                          placeholder="Add points"
                          className="w-32 text-center"
                          onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                  const value = parseInt((e.target as HTMLInputElement).value, 10);
                                  if (!isNaN(value)) {
                                      handleScoreChange(playerIndex, value);
                                      (e.target as HTMLInputElement).value = '';
                                  }
                              }
                          }}
                      />
                 </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="flex justify-between items-center pt-4">
        <EndGameDialog />
          <div className='flex gap-2'>
            <Button onClick={() => setShowScoreboard(true)} variant="secondary">
                <Trophy className="mr-2"/> View Full Scoreboard
            </Button>
          </div>
      </div>

      <AlertDialog open={showScoreboard} onOpenChange={setShowScoreboard}>
        <AlertDialogContent className="max-w-4xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-headline flex items-center gap-2"><Trophy/> Full Scoreboard</AlertDialogTitle>
            <AlertDialogDescription>
              Here are the scores for all rounds.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-headline">Player</TableHead>
                  {Array.from({ length: numRounds }, (_, i) => (
                    <TableHead key={i} className="text-center font-headline">R{i + 1}</TableHead>
                  ))}
                  <TableHead className="text-right font-headline">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map((player, playerIndex) => (
                  <TableRow key={player.id}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                            <Avatar className={cn('h-8 w-8 text-white', player.color)}>
                                <AvatarFallback className="bg-transparent">
                                    {avatars.find(a => a.name === player.avatar)?.icon}
                                </AvatarFallback>
                            </Avatar>
                            {player.name}
                        </div>
                    </TableCell>
                    {player.scores.map((score, roundIndex) => (
                      <TableCell key={roundIndex} className="text-center">{score}</TableCell>
                    ))}
                    <TableCell className="text-right font-bold text-lg text-primary">{playerTotals[playerIndex]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

