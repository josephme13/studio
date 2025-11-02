import { GameHistory } from '@/components/game-history';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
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
