"use client";

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Home, Play, Pause, RotateCcw, Timer as TimerIcon, Hourglass, Users } from 'lucide-react';
import Link from 'next/link';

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

  const formatTime = (seconds: number) => {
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
           <span className="font-headline text-6xl font-bold text-primary">{formatTime(timeLeft)}</span>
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
          <TabsTrigger value="stopwatch" disabled><Hourglass className="mr-2"/>Stopwatch</TabsTrigger>
          <TabsTrigger value="turn-tracker" disabled><Users className="mr-2"/>Turn Tracker</TabsTrigger>
        </TabsList>
        <TabsContent value="timer" className="mt-6">
          <CountdownTimer />
        </TabsContent>
        <TabsContent value="stopwatch">
            {/* Stopwatch component will go here */}
        </TabsContent>
        <TabsContent value="turn-tracker">
            {/* Turn tracker component will go here */}
        </TabsContent>
      </Tabs>
    </main>
  );
}
