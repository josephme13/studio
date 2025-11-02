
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
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Trash2,
  Users,
  Minus,
  Trophy,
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
  ArrowRight,
  Home,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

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
  score: number;
  currentRoundScore: number;
  avatar: string;
  color: string;
};

type HighScore = {
  name: string;
  score: number;
};

export default function ByTotalPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0].name);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [targetScore, setTargetScore] = useState(500);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const { toast } = useToast();
  const [currentRound, setCurrentRound] = useState(1);
  
  const [overallHighScore, setOverallHighScore] = useState<HighScore | null>(null);
  const [playerHighScores, setPlayerHighScores] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const storedOverallHighScore = localStorage.getItem('overallHighScore_total');
      if (storedOverallHighScore) {
        setOverallHighScore(JSON.parse(storedOverallHighScore));
      }
      const storedPlayerHighScores = localStorage.getItem('playerHighScores_total');
      if (storedPlayerHighScores) {
        setPlayerHighScores(JSON.parse(storedPlayerHighScores));
      }
    } catch (error) {
      console.error("Failed to read from localStorage", error);
    }
  }, []);

  const handleAddPlayer = () => {
    if (newPlayerName.trim() !== '') {
      const newPlayer: Player = {
        id: Date.now(),
        name: newPlayerName.trim(),
        score: 0,
        currentRoundScore: 0,
        avatar: selectedAvatar,
        color: selectedColor,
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
    if (targetScore <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Target Score',
        description: 'Please set a positive target score.',
      });
      return;
    }
    setPlayers(players.map(p => ({...p, score: 0, currentRoundScore: 0})));
    setCurrentRound(1);
    setIsGameStarted(true);
    setIsGameOver(false);
    setWinner(null);
  };
  
  const handleScoreChange = (playerIndex: number, amount: number) => {
    const newPlayers = [...players];
    const newRoundScore = newPlayers[playerIndex].currentRoundScore + amount;
    newPlayers[playerIndex].currentRoundScore = newRoundScore;
    setPlayers(newPlayers);
  };

  const handleNextRound = () => {
    const newPlayers = players.map(p => ({
        ...p,
        score: p.score + p.currentRoundScore,
        currentRoundScore: 0
    }));
    setPlayers(newPlayers);
    setCurrentRound(currentRound + 1);
    checkWinner(newPlayers);
  };

  const checkWinner = (currentPlayers: Player[]) => {
    const potentialWinner = currentPlayers.find(p => p.score >= targetScore);
    if (potentialWinner) {
      // If there's a tie, find the player with the highest score
      const maxScore = Math.max(...currentPlayers.map(p => p.score));
      const actualWinner = currentPlayers.find(p => p.score === maxScore);
      handleFinishGame(actualWinner || potentialWinner, currentPlayers);
    }
  }
  
  const handleEndGame = () => {
    setIsGameStarted(false);
    setIsGameOver(false);
    setPlayers([]);
    setTargetScore(500);
    setWinner(null);
  }

  const handleFinishGame = (gameWinner: Player, finalPlayers: Player[]) => {
    setWinner(gameWinner);
    const newPlayerHighScores = {...playerHighScores};
    let newOverallHighScore = overallHighScore ? {...overallHighScore} : null;

    finalPlayers.forEach((player) => {
      // Update player personal best
      if (!newPlayerHighScores[player.name] || player.score > newPlayerHighScores[player.name]) {
        newPlayerHighScores[player.name] = player.score;
      }
    });

    // Update overall high score - based on the actual winner's score.
    if (!newOverallHighScore || gameWinner.score > newOverallHighScore.score) {
      newOverallHighScore = { name: gameWinner.name, score: gameWinner.score };
    }

    try {
      localStorage.setItem('playerHighScores_total', JSON.stringify(newPlayerHighScores));
      if (newOverallHighScore) {
        localStorage.setItem('overallHighScore_total', JSON.stringify(newOverallHighScore));
      }
    } catch (error) {
      console.error("Failed to write to localStorage", error);
    }
    
    setPlayerHighScores(newPlayerHighScores);
    setOverallHighScore(newOverallHighScore);
    setIsGameOver(true);
  }

  if (isGameOver) {
    return (
      <main className="container mx-auto p-4 md:p-8 bg-background font-sans">
        <div className="absolute top-4 left-4">
          <Link href="/" passHref>
            <Button variant="outline">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>
        <div className="space-y-8 max-w-4xl mx-auto text-center pt-16">
            <header className="space-y-4">
                <Trophy className="mx-auto h-24 w-24 text-yellow-400" />
                <h1 className="font-headline text-5xl font-bold text-primary">Game Over!</h1>
                {winner ? (
                    <>
                        <p className="text-2xl text-muted-foreground">Congratulations to the winner!</p>
                        <p className="font-headline text-4xl font-bold">
                            {winner.name}
                        </p>
                    </>
                ) : (
                   <p className="text-2xl text-muted-foreground">The game has ended.</p>
                )}
            </header>

            <Card>
                <CardHeader>
                    <CardTitle>Final Scores</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-headline">Player</TableHead>
                                <TableHead className="text-right font-headline">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {players.map((player) => (
                                <TableRow key={player.id} className={winner?.id === player.id ? 'bg-primary/20' : ''}>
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
                                    <TableCell className="text-right font-bold text-lg text-primary">{player.score}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Button onClick={handleEndGame} size="lg">
                <RotateCcw /> New Game
            </Button>
        </div>
      </main>
    );
  }
  
  if (!isGameStarted) {
    return (
      <main className="container mx-auto p-4 md:p-8 bg-background font-sans">
         <div className="absolute top-4 left-4">
          <Link href="/" passHref>
            <Button variant="outline">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>
        <div className="space-y-8 max-w-2xl mx-auto pt-16">
            <header className="text-center">
                <h1 className="font-headline text-5xl font-bold text-primary">Points-Based Scorecard</h1>
                <p className="text-muted-foreground mt-2">Set up your game and race to the target score.</p>
            </header>

            {overallHighScore && (
              <Card className="bg-accent/20 border-accent">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2 font-headline text-primary"><Zap /> Overall High Score</CardTitle>
                  <CardDescription className="text-lg">{overallHighScore.name}: <span className="font-bold text-white">{overallHighScore.score}</span> points</CardDescription>
                </CardHeader>
              </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Users />Player Setup</CardTitle>
                    <CardDescription>Add players and set the target score for the game. Personal bests are shown for returning players.</CardDescription>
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
                        <label htmlFor='targetScore' className="text-sm font-medium">Target Score</label>
                        <Input
                            id="targetScore"
                            type="number"
                            value={targetScore}
                            onChange={(e) => setTargetScore(Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="w-24"
                        />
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
                                    {playerHighScores[player.name] !== undefined && (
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
      </main>
    );
  }

  return (
    <main className="container mx-auto p-4 md:p-8 bg-background font-sans">
      <div className="space-y-6">
        <header className="flex justify-between items-center">
            <div>
              <h1 className="font-headline text-4xl font-bold text-primary">Round {currentRound}</h1>
              <p className="text-muted-foreground">First to {targetScore} points wins. Enter scores for this round.</p>
            </div>
            <div className="flex items-center gap-2">
                <Link href="/" passHref>
                  <Button variant="outline">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </Button>
                </Link>
                <Button onClick={handleEndGame} variant="destructive">End Game</Button>
                <Button onClick={handleNextRound}>
                    Next Round <ArrowRight className="ml-2" />
                </Button>
            </div>
          </header>
          
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((player, playerIndex) => (
            <Card key={player.id} className={cn(player.color)} >
              <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Avatar className={cn('h-10 w-10 text-white', player.color)}>
                      <AvatarFallback className="bg-transparent text-xl">
                        {avatars.find(a => a.name === player.avatar)?.icon}
                      </AvatarFallback>
                    </Avatar>
                    {player.name}
                  </CardTitle>
                  <CardDescription className="text-white font-bold">Total Score: {player.score}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-white/80 -mt-4">Round Score:</p>
                  <div className="flex items-center justify-center gap-4">
                      <Button onClick={() => handleScoreChange(playerIndex, -1)} size="icon" variant="secondary"><Minus/></Button>
                      <span className="text-4xl font-bold w-24 text-center">{player.currentRoundScore}</span>
                      <Button onClick={() => handleScoreChange(playerIndex, 1)} size="icon" variant="secondary"><Plus/></Button>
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
    </main>
  );
}
