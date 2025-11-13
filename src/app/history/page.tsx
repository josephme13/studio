import { GameHistory } from '@/components/game-history';

export default function HistoryPage() {
    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="space-y-8 max-w-4xl mx-auto">
                <header className="text-center">
                    <h1 className="font-headline text-5xl font-bold text-primary">Game History</h1>
                    <p className="text-muted-foreground mt-2">Review your past battles and victories.</p>
                </header>
                <GameHistory />
            </div>
        </main>
    );
}
