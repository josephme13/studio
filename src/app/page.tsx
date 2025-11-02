
import { GameCard } from '@/components/game-card';
import { Dices, Trophy, ListOrdered } from 'lucide-react';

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

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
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
          description="Race to a target score. Ideal for games like Rummy or any game where the first to a point total wins."
        />
        <GameCard
          href="/dice-roller"
          icon={<Dices className="h-10 w-10" />}
          title="Dice Roller"
          description="A dedicated page for all your dice rolling needs. Supports various dice types."
        />
      </div>
    </main>
  );
}
