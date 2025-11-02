'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Scoreboard } from '@/components/scoreboard';
import { Dices, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

function ArenaContent() {
    const searchParams = useSearchParams();
    const modules = searchParams.getAll('modules');

    const renderModule = (moduleId: string) => {
        switch (moduleId) {
            case 'scoreboard-round':
                return <Scoreboard gameType="by-round" />;
            // Add other modules here as they are refactored
            case 'dice-roller':
                 return (
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Dices/> Dice Roller</CardTitle></CardHeader>
                        <CardContent><p className="text-muted-foreground">Dice roller module will be displayed here.</p></CardContent>
                    </Card>
                );
            case 'timer':
                return (
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Timer/> Turn Timer</CardTitle></CardHeader>
                        <CardContent><p className="text-muted-foreground">Timer module will be displayed here.</p></CardContent>
                    </Card>
                );
            default:
                return null;
        }
    };

    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="absolute top-4 left-4">
                <Link href="/" passHref>
                <Button variant="outline">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                </Button>
                </Link>
            </div>
             <header className="text-center mb-8 pt-16">
                <h1 className="font-headline text-5xl font-bold text-primary">Game Arena</h1>
                <p className="text-muted-foreground mt-2">Your custom game session is ready.</p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="col-span-1 lg:col-span-2">
                    {modules.includes('scoreboard-round') && renderModule('scoreboard-round')}
                </div>

                <div className="col-span-1 grid gap-8">
                     {modules.filter(m => m !== 'scoreboard-round').map(m => (
                        <div key={m}>
                            {renderModule(m)}
                        </div>
                     ))}
                </div>
            </div>
             {modules.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">No modules selected for this session.</p>
                    <Link href="/play/setup" passHref>
                        <Button className="mt-4">Go to Setup</Button>
                    </Link>
                </div>
            )}
        </main>
    );
}

export default function ArenaPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ArenaContent />
        </Suspense>
    )
}
