
'use client';

import { Button } from '@/components/ui/button';
import { ListOrdered, Target, Trophy, LayoutGrid } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4 text-center">
      <div className="space-y-4">
        <h1 className="font-headline text-6xl font-bold text-primary md:text-7xl">
          ScoreMaster
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Welcome to your ultimate companion for every board game night. Select a scorecard from the sidebar to get started!
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Button asChild size="lg">
            <Link href="/play/by-round">
              <ListOrdered />
              New Round-Based Game
            </Link>
          </Button>
           <Button asChild size="lg" variant="secondary">
            <Link href="/play/by-total">
              <Trophy />
              New Points-Based Game
            </Link>
          </Button>
           <Button asChild size="lg" variant="secondary">
            <Link href="/play/phase-10">
              <Target />
              New Phase 10 Game
            </Link>
          </Button>
           <Button asChild size="lg" variant="secondary">
            <Link href="/play/yahtzee">
              <LayoutGrid/>
              New Yahtzee Game
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
