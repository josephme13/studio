
'use client';

import { GameHistory } from '@/components/game-history';
import SavedGamesList from '@/components/saved-games-list';

export default function HistoryPage() {
    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="space-y-8 max-w-4xl mx-auto">
                <header className="text-center">
                    <h1 className="font-headline text-5xl font-bold text-primary">Your Games</h1>
                    <p className="text-muted-foreground mt-2">Resume a saved game or review your past victories.</p>
                </header>

                <section>
                    <h2 className="font-headline text-3xl font-bold mb-4">In-Progress Games</h2>
                    <SavedGamesList />
                </section>

                <section>
                    <h2 className="font-headline text-3xl font-bold mb-4">Completed Game History</h2>
                    <GameHistory />
                </section>

            </div>
        </main>
    );
}
