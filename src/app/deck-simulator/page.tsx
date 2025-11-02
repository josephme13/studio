
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Home, Plus, BookCopy, Users, Settings, Trash2 } from 'lucide-react';
import { useUser } from '@/firebase';

// Mock data for now
const presetDecks = [
    { id: 'standard-52', name: 'Standard 52-Card Deck', description: 'The classic deck for countless games.' },
    { id: 'uno', name: 'Uno Deck', description: 'Get ready for some colorful fun.' },
];

const customDecks = [
    { id: 'custom-1', name: 'Truth or Dare', description: 'Custom prompts for your party.' },
    { id: 'custom-2', name: 'Trivia Night', description: 'A set of custom trivia questions.' },
];


// Main Component
export default function DeckSimulatorPage() {
  const { user } = useUser();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // If a session is active, show the table view. Otherwise, show the deck selection.
  if (activeSessionId) {
    return <CardTableView sessionId={activeSessionId} onExit={() => setActiveSessionId(null)} />;
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center p-4">
      <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Home
          </Button>
        </Link>
      </div>

      <div className="flex w-full max-w-4xl flex-col items-center gap-8 pt-16">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">Card Deck Simulator</h1>
          <p className="mt-2 text-lg text-muted-foreground">Choose a deck to start a new game session.</p>
        </header>

        {/* Preset Decks */}
        <div className="w-full space-y-4">
            <h2 className="font-headline text-2xl">Preset Decks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {presetDecks.map(deck => (
                    <Card key={deck.id} className="hover:border-primary hover:shadow-lg transition-all">
                        <CardHeader>
                            <CardTitle>{deck.name}</CardTitle>
                            <CardDescription>{deck.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Button className="w-full" onClick={() => setActiveSessionId('new-session')}>Start Game</Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>

        {/* Custom Decks */}
        <div className="w-full space-y-4">
            <div className="flex items-center justify-between">
                 <h2 className="font-headline text-2xl">Your Custom Decks</h2>
                 <Button variant="outline"><Plus className="mr-2" /> Create New Deck</Button>
            </div>
            
            {user ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {customDecks.map(deck => (
                        <Card key={deck.id} className="hover:border-primary hover:shadow-lg transition-all flex flex-col">
                            <CardHeader className="flex-grow">
                                <CardTitle>{deck.name}</CardTitle>
                                <CardDescription>{deck.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center gap-2">
                                <Button className="w-full" onClick={() => setActiveSessionId('new-session')}>Start Game</Button>
                                <Button variant="ghost" size="icon"><Settings /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive"><Trash2 /></Button>
                            </CardContent>
                        </Card>
                    ))}
                     {customDecks.length === 0 && (
                        <p className="text-muted-foreground md:col-span-2 text-center">You haven't created any custom decks yet.</p>
                     )}
                </div>
            ) : (
                <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
                    <p>
                        <Link href="/login" className="text-primary underline">Sign in</Link> to create and save your own custom decks.
                    </p>
                </div>
            )}
        </div>
      </div>
    </main>
  );
}


// Sub-component for the active game table view
function CardTableView({ sessionId, onExit }: { sessionId: string, onExit: () => void }) {
    // This will hold all the logic from your feature list in the upcoming steps.
    return (
        <main className="container mx-auto flex min-h-screen flex-col items-center p-4">
            <div className="absolute top-4 left-4 flex gap-2">
                <Link href="/" passHref>
                  <Button variant="outline">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </Button>
                </Link>
                 <Button variant="destructive" onClick={onExit}>Exit Game</Button>
            </div>
             <div className="flex w-full max-w-7xl flex-col items-center gap-8 pt-16">
                <header className="text-center">
                    <h1 className="font-headline text-5xl font-bold text-primary">Game Table</h1>
                    <p className="mt-2 text-lg text-muted-foreground">Session ID: {sessionId}</p>
                </header>

                <div className="text-center p-20 border-2 border-dashed rounded-lg w-full">
                    <h2 className="font-headline text-2xl">Coming Soon...</h2>
                    <p className="text-muted-foreground">This is where the magic will happen! Deck, discard pile, player hands, and all actions will be here.</p>
                </div>
             </div>
        </main>
    );
}


    