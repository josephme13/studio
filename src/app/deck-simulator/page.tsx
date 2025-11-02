
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Home, Plus, Trash2, Settings, Loader2 } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import {
  doc,
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { standardDeck } from '@/lib/decks';
import { Deck, Card as CardType } from '@/lib/decks';
import { CardStack, EmptyCardSlot } from '@/components/card-views';

// Mock data for now
const presetDecks = [
  {
    id: 'standard-52',
    name: 'Standard 52-Card Deck',
    description: 'The classic deck for countless games.',
  },
  {
    id: 'uno',
    name: 'Uno Deck',
    description: 'Get ready for some colorful fun. (Coming Soon)',
  },
];

const customDecks: any[] = [];

// Main Component
export default function DeckSimulatorPage() {
  const { user } = useUser();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const handleStartSession = async (deckType: 'standard-52' | 'uno') => {
    if (!firestore) return;
    if (deckType === 'uno') {
      alert('Uno deck coming soon!');
      return;
    }

    setIsLoading(true);
    try {
      // Shuffle the deck
      const shuffledDeck = [...standardDeck].sort(() => Math.random() - 0.5);

      const sessionDoc = await addDoc(collection(firestore, 'sessions'), {
        deckId: deckType,
        cardsRemaining: shuffledDeck,
        drawnCards: [],
        discardPile: [],
        playerHands: {},
        currentPlayerIndex: 0,
        createdAt: serverTimestamp(),
      });
      setActiveSessionId(sessionDoc.id);
    } catch (error) {
      console.error('Error starting session:', error);
      // Handle error with a toast or message
    } finally {
      setIsLoading(false);
    }
  };

  // If a session is active, show the table view. Otherwise, show the deck selection.
  if (activeSessionId) {
    return (
      <CardTableView
        sessionId={activeSessionId}
        onExit={() => setActiveSessionId(null)}
      />
    );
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
          <h1 className="font-headline text-5xl font-bold text-primary">
            Card Deck Simulator
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Choose a deck to start a new game session.
          </p>
        </header>

        {/* Preset Decks */}
        <div className="w-full space-y-4">
          <h2 className="font-headline text-2xl">Preset Decks</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {presetDecks.map((deck) => (
              <Card
                key={deck.id}
                className="transition-all hover:border-primary hover:shadow-lg"
              >
                <CardHeader>
                  <CardTitle>{deck.name}</CardTitle>
                  <CardDescription>{deck.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    className="w-full"
                    onClick={() =>
                      handleStartSession(deck.id as 'standard-52' | 'uno')
                    }
                    disabled={isLoading || deck.id === 'uno'}
                  >
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      'Start Game'
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Custom Decks */}
        <div className="w-full space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-2xl">Your Custom Decks</h2>
            <Button variant="outline">
              <Plus className="mr-2" /> Create New Deck
            </Button>
          </div>

          {user ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {customDecks.map((deck) => (
                <Card
                  key={deck.id}
                  className="flex flex-col transition-all hover:border-primary hover:shadow-lg"
                >
                  <CardHeader className="flex-grow">
                    <CardTitle>{deck.name}</CardTitle>
                    <CardDescription>{deck.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center gap-2">
                    <Button
                      className="w-full"
                      onClick={() => setActiveSessionId('new-session')}
                    >
                      Start Game
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Settings />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                    >
                      <Trash2 />
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {customDecks.length === 0 && (
                <p className="text-center text-muted-foreground md:col-span-2">
                  You haven't created any custom decks yet.
                </p>
              )}
            </div>
          ) : (
            <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
              <p>
                <Link href="/login" className="text-primary underline">
                  Sign in
                </Link>{' '}
                to create and save your own custom decks.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// Sub-component for the active game table view
function CardTableView({
  sessionId,
  onExit,
}: {
  sessionId: string;
  onExit: () => void;
}) {
  const firestore = useFirestore();
  const sessionDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'sessions', sessionId);
  }, [firestore, sessionId]);

  const { data: session, isLoading } = useDoc(sessionDocRef);

  const handleDrawCard = async () => {
    if (!sessionDocRef || !session || session.cardsRemaining.length === 0)
      return;

    const newCardsRemaining = [...session.cardsRemaining];
    const drawnCard = newCardsRemaining.pop();
    const newDiscardPile = [drawnCard, ...session.discardPile];

    await updateDoc(sessionDocRef, {
      cardsRemaining: newCardsRemaining,
      discardPile: newDiscardPile,
    });
  };

  const handleShuffleDeck = async () => {
    if (!sessionDocRef || !session) return;
    const combinedDeck = [...session.cardsRemaining, ...session.discardPile];
    const shuffled = combinedDeck.sort(() => Math.random() - 0.5);
    await updateDoc(sessionDocRef, {
      cardsRemaining: shuffled,
      discardPile: [],
    });
  };

  if (isLoading || !session) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  const topOfDiscard = session.discardPile?.[0] ?? null;

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center p-4">
      <div className="absolute top-4 left-4 flex gap-2">
        <Button variant="destructive" onClick={onExit}>
          Exit Game
        </Button>
      </div>
      <div className="flex w-full max-w-7xl flex-col items-center gap-8 pt-16">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">
            Game Table
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Session ID: {sessionId}
          </p>
        </header>

        {/* Center Table Area */}
        <div className="flex w-full items-center justify-center gap-8 rounded-lg border-2 border-dashed p-8">
          {/* Deck */}
          <div className="flex flex-col items-center gap-2">
            <CardStack
              cards={session.cardsRemaining}
              onClick={handleDrawCard}
            />
            <span className="font-bold">
              Deck ({session.cardsRemaining.length})
            </span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-2">
            {topOfDiscard ? (
              <CardStack cards={session.discardPile} />
            ) : (
              <EmptyCardSlot />
            )}
            <span className="font-bold">
              Discard ({session.discardPile.length})
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button onClick={handleDrawCard} disabled={session.cardsRemaining.length === 0}>
            Draw Card
          </Button>
          <Button onClick={handleShuffleDeck} variant="outline">
            Shuffle Deck & Discard Pile
          </Button>
        </div>
      </div>
    </main>
  );
}
