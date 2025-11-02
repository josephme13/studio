'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Scoreboard } from '@/components/scoreboard';
import { Dices, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

function ArenaContent() {
    const searchParams = useSearchParams();
    const modules = searchParams.getAll('modules');
    const [scoreboardType, setScoreboardType] = useState<'by-round' | 'by-total' | null>(null);

    const hasScoreboard = modules.includes('scoreboard');
    const toolModules = modules.filter(m => m !== 'scoreboard');

    const renderModule = (moduleId: string) => {
        switch (moduleId) {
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
    
    if (hasScoreboard && !scoreboardType) {
        return (
             <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl">Choose Scoreboard Type</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <RadioGroup onValueChange={(value) => setScoreboardType(value as 'by-round' | 'by-total')}>
                            <Label htmlFor="by-round" className="flex items-center gap-4 rounded-lg border p-4 transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                                <RadioGroupItem value="by-round" id="by-round" />
                                <div>
                                    <h3 className="font-bold">Round-Based</h3>
                                    <p className="text-sm text-muted-foreground">Track scores over a set number of rounds.</p>
                                </div>
                            </Label>
                             <Label htmlFor="by-total" className="flex items-center gap-4 rounded-lg border p-4 transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                                <RadioGroupItem value="by-total" id="by-total" />
                                <div>
                                    <h3 className="font-bold">Points-Based</h3>
                                    <p className="text-sm text-muted-foreground">Race to a target score to determine the winner.</p>
                                </div>
                            </Label>
                        </RadioGroup>
                    </CardContent>
                </Card>
            </main>
        )
    }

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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-3 xl:col-span-2">
                    {hasScoreboard && scoreboardType && <Scoreboard gameType={scoreboardType} />}
                </div>

                <div className="hidden xl:grid gap-8 lg:col-span-1">
                     {toolModules.map(m => (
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
