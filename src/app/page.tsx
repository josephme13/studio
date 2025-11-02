
import { GameCard } from '@/components/game-card';
import { Dices, Trophy, ListOrdered, Timer, Shuffle, Layers } from 'lucide-react';

export default function Home() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <header className="mb-12 text-center">
        <h1 className="font-headline text-5xl font-bold text-primary md:text-6xl">
          ScoreMaster
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Your companion for every board game night.
        </p>
      </header>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <GameCard
          href="/play/by-round"
          icon={<ListOrdered className="h-10 w-10" />}
          title="Round-Based Scorecard"
          description="Track scores round by round. Perfect for games like golf or card games with fixed rounds."
        />
        <GameCard
          href="/play/by-total"
          icon={<Trophy className="h-10 w-10" />}
          title="Points-Based Scorecard"
          description="Race to a target score. Ideal for games where the first to a point total wins."
        />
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
          description="Coin flips, spinners, and random number generators for house rules and tie-breakers."
        />
         <GameCard
          href="/deck-simulator"
          icon={<Layers className="h-10 w-10" />}
          title="Card Deck Simulator"
          description="Draw from a standard 52-card deck, with shuffling and deck presets."
        />
      </div>
    </main>
  );
}
