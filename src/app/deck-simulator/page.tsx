
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, Layers, Shuffle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

type CardType = {
  suit: Suit;
  rank: Rank;
};

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const createDeck = (): CardType[] => {
  return SUITS.flatMap(suit => RANKS.map(rank => ({ suit, rank })));
};

const shuffleDeck = (deck: CardType[]): CardType[] => {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
};

const CardFace = ({ card, className }: { card: CardType, className?: string }) => {
    const suitIcons = {
        hearts: '♥',
        diamonds: '♦',
        clubs: '♣',
        spades: '♠'
    };
    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

    return (
        <div className={cn(
            "relative flex h-80 w-56 flex-col justify-between rounded-xl border-2 bg-white p-4 shadow-lg",
            isRed ? 'text-red-600' : 'text-black',
            className
        )}>
            <div className="text-left">
                <div className="text-4xl font-bold">{card.rank}</div>
                <div className="text-2xl">{suitIcons[card.suit]}</div>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-7xl opacity-50">
                {suitIcons[card.suit]}
            </div>
            <div className="rotate-180 text-left">
                <div className="text-4xl font-bold">{card.rank}</div>
                <div className="text-2xl">{suitIcons[card.suit]}</div>
            </div>
        </div>
    );
};

const CardBack = ({ className }: { className?: string }) => (
    <div className={cn("flex h-80 w-56 items-center justify-center rounded-xl border-2 bg-blue-500 p-4 shadow-lg", className)}>
        <div className="h-full w-full rounded-md border-2 border-blue-300 bg-blue-400 flex items-center justify-center">
            <Layers className="h-24 w-24 text-blue-200" />
        </div>
    </div>
);

export default function DeckSimulatorPage() {
  const [deck, setDeck] = useState<CardType[]>([]);
  const [drawnCard, setDrawnCard] = useState<CardType | null>(null);
  const [discardPile, setDiscardPile] = useState<CardType[]>([]);

  const initialDeck = useMemo(() => createDeck(), []);

  useEffect(() => {
    setDeck(shuffleDeck(initialDeck));
  }, [initialDeck]);

  const handleDrawCard = () => {
    if (deck.length > 0) {
      const [newDrawnCard, ...remainingDeck] = deck;
      setDrawnCard(newDrawnCard);
      setDeck(remainingDeck);
      if (drawnCard) {
        setDiscardPile([drawnCard, ...discardPile]);
      }
    } else {
        // If deck is empty, you can shuffle the discard pile to create a new deck
        if(discardPile.length > 0) {
            const newShuffledDeck = shuffleDeck(discardPile);
            const [newDrawnCard, ...remainingDeck] = newShuffledDeck;
            setDrawnCard(newDrawnCard);
            setDeck(remainingDeck);
            setDiscardPile([]);
             if (drawnCard) {
                setDiscardPile([drawnCard]);
             }
        } else {
             setDrawnCard(null);
        }
    }
  };

  const handleShuffle = () => {
    setDeck(shuffleDeck([...initialDeck]));
    setDrawnCard(null);
    setDiscardPile([]);
  };

  const handleReset = () => {
    setDeck(shuffleDeck(initialDeck));
    setDrawnCard(null);
    setDiscardPile([]);
  };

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

      <div className="flex w-full max-w-5xl flex-col items-center gap-8">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">Card Deck Simulator</h1>
          <p className="mt-2 text-lg text-muted-foreground">Standard 52-card deck</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full">
            {/* Deck */}
            <div className="flex flex-col items-center gap-2">
                <h2 className="font-headline text-2xl">Deck</h2>
                <div className="relative w-56 h-80">
                    {deck.length > 0 ? (
                        <>
                            <CardBack className="absolute transform transition-transform hover:-translate-y-2 cursor-pointer" onClick={handleDrawCard}/>
                            {deck.length > 1 && <CardBack className="absolute top-1 left-1" />}
                            {deck.length > 2 && <CardBack className="absolute top-2 left-2" />}
                        </>
                     ) : <div className="h-80 w-56 flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>No cards left</p></div>}
                </div>
                <p>{deck.length} cards remaining</p>
            </div>

            {/* Drawn Card */}
             <div className="flex flex-col items-center gap-2">
                <h2 className="font-headline text-2xl">Last Drawn</h2>
                {drawnCard ? <CardFace card={drawnCard} /> : <div className="h-80 w-56 flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>Draw a card</p></div>}
                <p>&nbsp;</p>
            </div>

            {/* Discard Pile */}
             <div className="flex flex-col items-center gap-2">
                <h2 className="font-headline text-2xl">Discard Pile</h2>
                <div className="relative w-56 h-80">
                    {discardPile.length > 0 ? (
                        <>
                            <CardFace card={discardPile[0]} className="absolute" />
                             {discardPile.length > 1 && <CardFace card={discardPile[1]} className="absolute top-1 left-1 -z-10" />}
                             {discardPile.length > 2 && <CardFace card={discardPile[2]} className="absolute top-2 left-2 -z-20" />}
                        </>
                    ) : <div className="h-80 w-56 flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>Empty</p></div>}
                </div>
                <p>{discardPile.length} cards in discard</p>
            </div>
        </div>

        <div className="flex gap-4 mt-4">
            <Button onClick={handleDrawCard} size="lg">
                <Layers className="mr-2"/> Draw Card
            </Button>
             <Button onClick={handleShuffle} size="lg" variant="outline">
                <Shuffle className="mr-2"/> Shuffle Deck
            </Button>
             <Button onClick={handleReset} size="lg" variant="ghost">
                <RotateCcw className="mr-2"/> Reset
            </Button>
        </div>
      </div>
    </main>
  );
}

    