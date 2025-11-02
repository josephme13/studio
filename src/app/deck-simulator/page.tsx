
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Home,
  Plus,
  Trash2,
  Users,
  Loader2,
  Shuffle,
  RotateCcw,
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import {
  doc,
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { standardDeck } from '@/lib/decks';
import type { Card as CardType } from '@/lib/decks';
import { PlayingCard, CardStack, EmptyCardSlot } from '@/components/card-views';
import { cn } from '@/lib/utils';

// Main Component
export default function DeckSimulatorPage() {
  const { user } = useUser();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const firestore = useFirestore();

  const handleStartSession = async () => {
    if (!firestore || !user) return;

    try {
      const shuffledDeck = [...standardDeck].sort(() => Math.random() - 0.5);

      const sessionDoc = await addDoc(collection(firestore, 'sessions'), {
        deckId: 'standard-52',
        cardsRemaining: shuffledDeck,
        discardPile: [],
        players: [], // Player list: {id, name}
        playerHands: {}, // Hands: {playerId: [card1, card2]}
        createdAt: serverTimestamp(),
        hostId: user.uid,
      });
      setActiveSessionId(sessionDoc.id);
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  const handleExitGame = async () => {
    if (firestore && activeSessionId) {
      // Clean up the session document from Firestore
      await deleteDoc(doc(firestore, 'sessions', activeSessionId));
    }
    setActiveSessionId(null);
  };

  // On initial load, start a new session automatically if not already in one.
  useEffect(() => {
    if (!activeSessionId && firestore && user) {
      handleStartSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, user]);

  if (!user || !firestore) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
        <p>Please sign in to use the Deck Simulator.</p>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  if (!activeSessionId) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <CardTableView sessionId={activeSessionId} onExit={handleExitGame} />
  );
}

// Player type for the session
type Player = {
  id: string;
  name: string;
};

// Sub-component for the active game table view
function CardTableView({
  sessionId,
  onExit,
}: {
  sessionId: string;
  onExit: () => void;
}) {
  const firestore = useFirestore();
  const [newPlayerName, setNewPlayerName] = useState('');

  const sessionDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'sessions', sessionId);
  }, [firestore, sessionId]);

  const { data: session, isLoading } = useDoc(sessionDocRef);

  const handleAddPlayer = async () => {
    if (!sessionDocRef || !session || !newPlayerName.trim()) return;

    const newPlayer: Player = {
      id: `player_${Date.now()}`,
      name: newPlayerName.trim(),
    };
    const updatedPlayers = [...(session.players || []), newPlayer];
    const updatedPlayerHands = {
      ...(session.playerHands || {}),
      [newPlayer.id]: [],
    };

    await updateDoc(sessionDocRef, {
      players: updatedPlayers,
      playerHands: updatedPlayerHands,
    });
    setNewPlayerName('');
  };

  const handleRemovePlayer = async (playerId: string) => {
    if (!sessionDocRef || !session) return;
    const updatedPlayers = session.players.filter(
      (p: Player) => p.id !== playerId
    );
    const updatedPlayerHands = { ...session.playerHands };
    delete updatedPlayerHands[playerId];

    await updateDoc(sessionDocRef, {
      players: updatedPlayers,
      playerHands: updatedPlayerHands,
    });
  };

  const handleDealCards = async (count: number) => {
    if (
      !sessionDocRef ||
      !session ||
      !session.players?.length ||
      session.cardsRemaining.length === 0
    )
      return;
    if (session.cardsRemaining.length < session.players.length * count) {
      alert('Not enough cards in the deck to deal!');
      return;
    }

    const newCardsRemaining = [...session.cardsRemaining];
    const newPlayerHands = JSON.parse(JSON.stringify(session.playerHands)); // Deep copy

    session.players.forEach((player: Player) => {
      for (let i = 0; i < count; i++) {
        const cardToDeal = newCardsRemaining.pop();
        if (cardToDeal) {
          newPlayerHands[player.id].push(cardToDeal);
        }
      }
    });

    await updateDoc(sessionDocRef, {
      cardsRemaining: newCardsRemaining,
      playerHands: newPlayerHands,
    });
  };

  const handleDrawCard = async () => {
    if (!sessionDocRef || !session || session.cardsRemaining.length === 0)
      return;

    const newCardsRemaining = [...session.cardsRemaining];
    const drawnCard = newCardsRemaining.pop();
    const newDiscardPile = drawnCard ? [drawnCard, ...session.discardPile] : session.discardPile;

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

  const handleNewGame = async () => {
    if (!sessionDocRef || !session) return;
    const shuffledDeck = [...standardDeck].sort(() => Math.random() - 0.5);
    const resetPlayerHands = session.players.reduce((acc: any, p: Player) => {
        acc[p.id] = [];
        return acc;
    }, {});


    await updateDoc(sessionDocRef, {
      cardsRemaining: shuffledDeck,
      discardPile: [],
      playerHands: resetPlayerHands,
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
    <main className="container mx-auto flex min-h-screen flex-col gap-4 p-4">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
           <Link href="/" passHref>
              <Button variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Button>
            </Link>
          <h1 className="font-headline text-3xl font-bold text-primary">
            Deck Simulator
          </h1>
        </div>
        <div className="flex items-center gap-2">
            <Button onClick={handleNewGame} variant="secondary">
                <RotateCcw/> New Game
            </Button>
            <Button variant="destructive" onClick={onExit}>
                End Session
            </Button>
        </div>
      </header>

      {/* Main Table Area */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Panel: Players & Controls */}
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users /> Players
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex w-full items-center space-x-2">
                <Input
                  type="text"
                  placeholder="Enter player name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                />
                <Button onClick={handleAddPlayer} size="icon">
                  <Plus />
                </Button>
              </div>
              <ul className="mt-4 space-y-2">
                {session.players?.map((player: Player) => (
                  <li
                    key={player.id}
                    className="flex items-center justify-between rounded-md bg-secondary p-2"
                  >
                    <span className="font-medium">{player.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemovePlayer(player.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </li>
                ))}
                {(!session.players || session.players.length === 0) && (
                    <p className="text-sm text-muted-foreground text-center">Add players to get started.</p>
                )}
              </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Deck Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button onClick={handleDrawCard} disabled={session.cardsRemaining.length === 0}>
                Draw Card
              </Button>
               <Button onClick={handleShuffleDeck} variant="outline">
                <Shuffle className="mr-2" /> Shuffle All Cards
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle>Deal Cards</CardTitle>
                <CardDescription>Deal cards to all players.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-2">
                <Button onClick={() => handleDealCards(2)} variant="secondary" disabled={!session.players?.length}>2</Button>
                <Button onClick={() => handleDealCards(5)} variant="secondary" disabled={!session.players?.length}>5</Button>
                <Button onClick={() => handleDealCards(7)} variant="secondary" disabled={!session.players?.length}>7</Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel: Game Table & Hands */}
        <div className="space-y-6 lg:col-span-2">
          {/* Center Table Area */}
          <div className="flex w-full items-center justify-center gap-8 rounded-lg border-2 border-dashed p-8">
            <div className="flex flex-col items-center gap-2">
              <CardStack
                cards={session.cardsRemaining}
                onClick={handleDrawCard}
                isFaceDown
              />
              <span className="font-bold">
                Deck ({session.cardsRemaining.length})
              </span>
            </div>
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

          {/* Player Hands */}
          <div className="space-y-4">
            <h2 className="font-headline text-2xl">Player Hands</h2>
            {session.players?.length > 0 ? (
                session.players.map((player: Player) => (
                <div key={player.id} className="rounded-lg border p-4">
                    <h3 className="font-bold">{player.name} ({session.playerHands[player.id]?.length} cards)</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {session.playerHands[player.id]?.length > 0 ? (
                             session.playerHands[player.id].map((card: CardType) => (
                                <PlayingCard key={card.id} card={card} />
                             ))
                        ) : (
                            <p className="text-sm text-muted-foreground">No cards in hand.</p>
                        )}
                    </div>
                </div>
                ))
            ) : (
                <p className="text-sm text-muted-foreground">Players will appear here once added.</p>
            )}
            </div>
        </div>
      </div>
    </main>
  );
}

    