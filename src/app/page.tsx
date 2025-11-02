'use client';

import { GameCard } from '@/components/game-card';
import { Dices, Trophy, ListOrdered, Timer, Shuffle, Layers, LogIn, User as UserIcon, LogOut, History, Settings2 } from 'lucide-react';
import { useUser, useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from 'firebase/auth';


function UserProfileButton() {
  const { user, isUserLoading } = useUser();
  const { auth } = useFirebase();

  const handleSignOut = () => {
    if (auth) {
      signOut(auth);
    }
  };

  if (isUserLoading) {
    return <Button variant="outline" size="icon" disabled><UserIcon className="h-4 w-4" /></Button>;
  }

  if (!user) {
    return (
      <Link href="/login" passHref>
        <Button variant="outline">
          <LogIn className="mr-2 h-4 w-4" />
          Login
        </Button>
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
            <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName ?? user.email}</p>
            {user.displayName && <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/history">
            <History className="mr-2 h-4 w-4" />
            <span>Game History</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


export default function Home() {
  const { user } = useUser();

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center p-4 md:p-8">
      <header className="w-full flex justify-between items-center mb-12 text-center relative">
        <div className="flex-1"></div>
        <div className="flex-1">
          <h1 className="font-headline text-5xl font-bold text-primary md:text-6xl">
            ScoreMaster
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your companion for every board game night.
          </p>
        </div>
        <div className="flex-1 flex justify-end">
          <UserProfileButton />
        </div>
      </header>
      
      <div className="w-full max-w-5xl mb-12">
        <GameCard
            href="/play/setup"
            icon={<Settings2 className="h-12 w-12" />}
            title="Set Up a New Game"
            description="Create a custom game session by combining scorecards, timers, and dice."
        />
      </div>

      <div className="w-full max-w-5xl text-center mb-6">
        <h2 className="font-headline text-3xl font-bold text-primary">Or Use a Standalone Tool</h2>
      </div>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <GameCard
          href="/dice-roller"
          icon={<Dices className="h-10 w-10" />}
          title="Dice Roller"
          description="A dedicated page for all your dice rolling needs. Supports various dice types."
        />
        <GameCard
          href="/timer"
          icon={<Timer className="h-10 w-10" />}
          title="Timer & Turn Tracker"
          description="Countdown timers, stopwatches, and turn management for any game."
        />
         <GameCard
          href="/randomizers"
          icon={<Shuffle className="h-10 w-10" />}
          title="Randomizers"
          description="Coin flips, spinners, and random number generators for tie-breakers."
        />
         <GameCard
          href="/deck-simulator"
          icon={<Layers className="h-10 w-10" />}
          title="Card Deck Simulator"
          description="Draw from a standard 52-card deck, with shuffling and deck presets."
        />
        <GameCard
          href="/history"
          icon={<History className="h-10 w-10" />}
          title="Game History"
          description="Review your past battles and victories."
        />
         <GameCard
          href="/play/by-total"
          icon={<Trophy className="h-10 w-10" />}
          title="Points-Based Scorecard"
          description="A simple scorecard for games where you race to a target score."
        />
      </div>
    </main>
  );
}
