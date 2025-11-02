
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Home, Play, Pause, RotateCcw, Timer as TimerIcon, Hourglass, Users, Flag, Trash2, Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const formatTime = (timeInMs: number) => {
    const minutes = Math.floor(timeInMs / 60000).toString().padStart(2, '0');
    const seconds = Math.floor((timeInMs % 60000) / 1000).toString().padStart(2, '0');
    const milliseconds = Math.floor((timeInMs % 1000) / 10).toString().padStart(2, '0');
    return `${minutes}:${seconds}.${milliseconds}`;
};

function CountdownTimer() {
  const [initialTime, setInitialTime] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Optional: Add sound or vibration here in the future
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, timeLeft]);

  const handleStartPause = () => {
    if (timeLeft > 0) {
      setIsActive(!isActive);
    }
  };

  const handleReset = useCallback(() => {
    setIsActive(false);
    setTimeLeft(initialTime);
  }, [initialTime]);

  const handleSetPreset = (seconds: number) => {
    setInitialTime(seconds);
    setTimeLeft(seconds);
    setIsActive(false);
  };
  
  const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseInt(e.target.value, 10) * 60;
    if (!isNaN(newTime) && newTime > 0) {
        handleSetPreset(newTime);
    }
  }

  const formatCountdownTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / initialTime) * 100;

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-center text-2xl gap-2">
            <TimerIcon /> Countdown
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div className="relative flex h-64 w-64 items-center justify-center">
            <svg className="absolute h-full w-full transform -rotate-90">
                <circle
                    className="text-primary/10"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    r="120"
                    cx="128"
                    cy="128"
                />
                <circle
                    className="text-primary transition-all duration-1000 ease-linear"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 120}
                    strokeDashoffset={(2 * Math.PI * 120) * (1 - progress / 100)}
                    stroke="currentColor"
                    fill="transparent"
                    r="120"
                    cx="128"
                    cy="128"
                />
            </svg>
           <span className="font-headline text-6xl font-bold text-primary">{formatCountdownTime(timeLeft)}</span>
        </div>

        <div className="flex w-full items-center justify-center gap-4">
            <Button onClick={handleStartPause} size="lg" className="w-32">
              {isActive ? <Pause className="mr-2"/> : <Play className="mr-2"/>}
              {isActive ? 'Pause' : 'Start'}
            </Button>
            <Button onClick={handleReset} size="lg" variant="outline" className="w-32">
                <RotateCcw className="mr-2"/> Reset
            </Button>
        </div>

        <div className="grid w-full grid-cols-2 md:grid-cols-4 gap-2">
            <Button onClick={() => handleSetPreset(30)} variant="secondary">30s</Button>
            <Button onClick={() => handleSetPreset(60)} variant="secondary">1m</Button>
            <Button onClick={() => handleSetPreset(120)} variant="secondary">2m</Button>
            <Button onClick={() => handleSetPreset(300)} variant="secondary">5m</Button>
        </div>
        <div className="flex w-full max-w-xs items-center gap-2">
            <Input type="number" placeholder="Custom mins" onChange={handleCustomTimeChange} />
        </div>
      </CardContent>
    </Card>
  );
}

function Stopwatch() {
    const [time, setTime] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [laps, setLaps] = useState<number[]>([]);
    const animationFrameId = useRef<number>();

    const updateTimer = useCallback(() => {
        setTime(prevTime => prevTime + 10);
        animationFrameId.current = requestAnimationFrame(updateTimer);
    }, []);

    useEffect(() => {
        if (isActive) {
            animationFrameId.current = requestAnimationFrame(updateTimer);
        } else {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        }

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [isActive, updateTimer]);

    const handleStartPause = () => {
        setIsActive(!isActive);
    };

    const handleReset = () => {
        setIsActive(false);
        setTime(0);
        setLaps([]);
    };

    const handleLap = () => {
        if (isActive) {
            setLaps(prevLaps => [...prevLaps, time]);
        }
    };
    
    const overallTime = time;
    const lastLapTime = laps.length > 0 ? laps[laps.length - 1] : 0;
    const currentLapTime = overallTime - lastLapTime;


  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-center text-2xl gap-2">
            <Hourglass /> Stopwatch
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="w-full flex flex-col items-center gap-2 mb-4">
             <span className="font-headline text-7xl font-bold text-primary">{formatTime(time)}</span>
             <p className="text-muted-foreground text-xl">
                Lap {laps.length + 1}: {formatTime(currentLapTime)}
             </p>
        </div>

        <div className="flex w-full items-center justify-center gap-4">
            <Button onClick={handleStartPause} size="lg" className="w-28">
              {isActive ? <Pause className="mr-2"/> : <Play className="mr-2"/>}
              {isActive ? 'Pause' : 'Start'}
            </Button>
             <Button onClick={handleLap} size="lg" variant="secondary" className="w-28" disabled={!isActive}>
                <Flag className="mr-2"/> Lap
            </Button>
            <Button onClick={handleReset} size="lg" variant="outline" className="w-28">
                <RotateCcw className="mr-2"/> Reset
            </Button>
        </div>

        {laps.length > 0 && (
            <ScrollArea className="h-40 w-full mt-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Lap</TableHead>
                            <TableHead>Time</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {laps.map((lapTime, index) => {
                            const previousLap = index > 0 ? laps[index - 1] : 0;
                            const lapDuration = lapTime - previousLap;
                            return (
                                <TableRow key={index}>
                                    <TableCell>Lap {index + 1}</TableCell>
                                    <TableCell>{formatTime(lapDuration)}</TableCell>
                                    <TableCell className="text-right">{formatTime(lapTime)}</TableCell>
                                </TableRow>
                            )
                        }).reverse()}
                    </TableBody>
                </Table>
            </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

function TurnTracker() {
  const [players, setPlayers] = useState<string[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [round, setRound] = useState(1);

  const handleAddPlayer = () => {
    if (newPlayerName.trim()) {
      setPlayers([...players, newPlayerName.trim()]);
      setNewPlayerName('');
    }
  };

  const handleRemovePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  const handleStartGame = () => {
    if (players.length > 0) {
      setIsGameStarted(true);
      setCurrentPlayerIndex(0);
      setRound(1);
    }
  };

  const handleNextPlayer = () => {
    const nextIndex = (currentPlayerIndex + 1);
    if (nextIndex >= players.length) {
      setRound(round + 1);
      setCurrentPlayerIndex(0);
    } else {
      setCurrentPlayerIndex(nextIndex);
    }
  };
  
  const handleEndGame = () => {
    setIsGameStarted(false);
    setPlayers([]);
  }

  if (!isGameStarted) {
    return (
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-center text-2xl gap-2">
            <Users /> Turn Tracker Setup
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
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
          <ul className="w-full space-y-2">
            {players.map((player, index) => (
              <li key={index} className="flex items-center justify-between bg-secondary p-2 rounded-md">
                <span className="font-medium">{player}</span>
                <Button variant="ghost" size="icon" onClick={() => handleRemovePlayer(index)}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
          <Button onClick={handleStartGame} disabled={players.length === 0} className="w-full mt-4">
            Start Tracking
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-2xl">
            <div className="flex items-center gap-2"><Users /> Turn Tracker</div>
            <span className="text-lg font-medium text-muted-foreground">Round {round}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <ul className="w-full space-y-3">
          {players.map((player, index) => (
            <li
              key={index}
              className={cn(
                "flex items-center gap-3 rounded-lg p-4 transition-all",
                index === currentPlayerIndex ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary'
              )}
            >
              <ArrowRight className={cn("transition-opacity", index === currentPlayerIndex ? 'opacity-100' : 'opacity-0')} />
              <span className="text-lg font-bold">{player}</span>
            </li>
          ))}
        </ul>
        <div className="flex w-full gap-2">
            <Button onClick={handleEndGame} variant="outline" className="w-full">End Session</Button>
            <Button onClick={handleNextPlayer} className="w-full">
                Next Player <ArrowRight className="ml-2" />
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}


export default function TimerPage() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Home
          </Button>
        </Link>
      </div>
      
      <Tabs defaultValue="timer" className="w-full max-w-lg">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timer"><TimerIcon className="mr-2"/>Timer</TabsTrigger>
          <TabsTrigger value="stopwatch"><Hourglass className="mr-2"/>Stopwatch</TabsTrigger>
          <TabsTrigger value="turn-tracker"><Users className="mr-2"/>Turn Tracker</TabsTrigger>
        </TabsList>
        <TabsContent value="timer" className="mt-6">
          <CountdownTimer />
        </TabsContent>
        <TabsContent value="stopwatch" className="mt-6">
            <Stopwatch />
        </TabsContent>
        <TabsContent value="turn-tracker" className="mt-6">
            <TurnTracker />
        </TabsContent>
      </Tabs>
    </main>
  );
}
