
"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Home, Layers, Shuffle, RotateCcw, Users, Plus, Trash2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

type CardType = {
  suit: Suit;
  rank: Rank;
};

type Player = {
    id: number;
    name: string;
    hand: CardType[];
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
            "relative flex h-48 w-36 flex-col justify-between rounded-lg border bg-white p-2 shadow-md",
            isRed ? 'text-red-600' : 'text-black',
            className
        )}>
            <div className="text-left">
                <div className="text-2xl font-bold">{card.rank}</div>
                <div className="text-lg">{suitIcons[card.suit]}</div>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl opacity-30">
                {suitIcons[card.suit]}
            </div>
            <div className="rotate-180 text-left">
                <div className="text-2xl font-bold">{card.rank}</div>
                <div className="text-lg">{suitIcons[card.suit]}</div>
            </div>
        </div>
    );
};

const CardBack = ({ className }: { className?: string }) => (
    <div className={cn(
        "flex h-80 w-56 items-center justify-center rounded-lg border-2 bg-blue-500 p-2 shadow-md",
        className
    )}>
        <div className="h-full w-full rounded-md border-2 border-blue-300 bg-blue-400 flex items-center justify-center">
            <Layers className="h-24 w-24 text-blue-200" />
        </div>
    </div>
);

export default function DeckSimulatorPage() {
  const [deck, setDeck] = useState<CardType[]>([]);
  const [drawnCard, setDrawnCard] = useState<CardType | null>(null);
  const [discardPile, setDiscardPile] = useState<CardType[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const { toast } = useToast();

  const initialDeck = useMemo(() => createDeck(), []);

  useEffect(() => {
    resetGame();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddPlayer = () => {
    if (newPlayerName.trim() !== '' && players.length < 6) {
        setPlayers([...players, { id: Date.now(), name: newPlayerName.trim(), hand: [] }]);
        setNewPlayerName('');
    } else if (players.length >= 6) {
        toast({
            variant: "destructive",
            title: "Max Players Reached",
            description: "You can add a maximum of 6 players."
        });
    }
  };

  const handleRemovePlayer = (id: number) => {
    const playerToRemove = players.find(p => p.id === id);
    if (playerToRemove) {
      // Return player's cards to the deck
      const newDeck = [...deck, ...playerToRemove.hand];
      setDeck(shuffleDeck(newDeck));
    }
    setPlayers(players.filter(p => p.id !== id));
  };
  
  const handleDrawCard = () => {
    let currentDeck = [...deck];
    if (currentDeck.length === 0) {
        if (discardPile.length > 0) {
            toast({ title: "Reshuffling...", description: "Deck is empty. Shuffling discard pile."});
            currentDeck = shuffleDeck(discardPile);
            setDiscardPile([]);
        } else {
            toast({ title: "Deck is empty!" });
            return;
        }
    }
    
    const [newDrawnCard, ...remainingDeck] = currentDeck;
    setDrawnCard(newDrawnCard);
    setDeck(remainingDeck);
    if (drawnCard) {
      setDiscardPile([drawnCard, ...discardPile]);
    }
  };

  const handleDealCards = (numToDeal: number) => {
    if (players.length === 0) {
        toast({ variant: 'destructive', title: 'No Players!', description: `Add players before dealing.`});
        return;
    }
    if (deck.length < players.length * numToDeal) {
        toast({ variant: 'destructive', title: 'Not enough cards!', description: `Cannot deal ${numToDeal} cards to ${players.length} players.`});
        return;
    }

    const updatedPlayers = [...players];
    let tempDeck = [...deck];

    for (let i = 0; i < numToDeal; i++) {
        for (let j = 0; j < updatedPlayers.length; j++) {
            const cardToDeal = tempDeck.shift();
            if (cardToDeal) {
                updatedPlayers[j].hand.push(cardToDeal);
            }
        }
    }

    setPlayers(updatedPlayers);
    setDeck(tempDeck);
  };

  const handleShuffleAll = () => {
    const allCards = [
        ...deck, 
        ...discardPile, 
        ...(drawnCard ? [drawnCard] : []),
        ...players.flatMap(p => p.hand)
    ];
    setDeck(shuffleDeck(allCards));
    setPlayers(players.map(p => ({ ...p, hand: [] })));
    setDrawnCard(null);
    setDiscardPile([]);
    toast({ title: "Deck Reshuffled", description: "All cards have been collected and reshuffled."});
  };

  const resetGame = () => {
    setDeck(shuffleDeck(initialDeck));
    setDrawnCard(null);
    setDiscardPile([]);
    setPlayers([]);
    setNewPlayerName('');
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

      <div className="flex w-full max-w-7xl flex-col items-center gap-8">
        <header className="text-center">
          <h1 className="font-headline text-5xl font-bold text-primary">Card Deck Simulator</h1>
          <p className="mt-2 text-lg text-muted-foreground">Standard 52-card deck</p>
        </header>

        {/* Player Setup */}
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2 text-2xl">
                   <Users/> Player Setup
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex w-full items-center justify-center space-x-2">
                    <Input
                        className="max-w-xs"
                        type="text"
                        placeholder="Enter player name"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
                    />
                    <Button onClick={handleAddPlayer}><Plus className="mr-2 h-4 w-4" /> Add Player</Button>
                    <Button onClick={resetGame} size="lg" variant="ghost">
                        <RotateCcw className="mr-2"/> New Game
                    </Button>
                </div>
                 {players.length > 0 && (
                    <ul className="flex flex-wrap justify-center gap-2">
                        {players.map(player => (
                            <li key={player.id} className="flex items-center justify-between bg-secondary p-2 rounded-md">
                                <span className="font-medium">{player.name}</span>
                                <Button variant="ghost" size="icon" onClick={() => handleRemovePlayer(player.id)}>
                                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>

        {/* The Table */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full items-start">
            {/* Deck */}
            <div className="flex flex-col items-center gap-2">
                <h2 className="font-headline text-2xl">Deck</h2>
                <div className="relative w-56 h-80">
                    {deck.length > 0 ? (
                        <>
                            <CardBack className="absolute transform transition-transform hover:-translate-y-2 cursor-pointer" onClick={handleDrawCard}/>
                            {deck.length > 1 && <div className="absolute top-1 left-1 -z-10"><CardBack className="opacity-80"/></div>}
                            {deck.length > 2 && <div className="absolute top-2 left-2 -z-20"><CardBack className="opacity-60"/></div>}
                        </>
                     ) : <div className="h-80 w-56 flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>No cards left</p></div>}
                </div>
                <p>{deck.length} cards remaining</p>
                <Button onClick={handleDrawCard} size="lg">
                    <Layers className="mr-2"/> Draw Card
                </Button>
            </div>

            {/* Drawn Card & Discard Pile */}
             <div className="flex flex-col items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                    <h2 className="font-headline text-2xl">Last Drawn</h2>
                    <div className="h-80 w-56 flex items-center justify-center">
                      {drawnCard ? <CardFace card={drawnCard} className="w-full h-full"/> : <div className="h-full w-full flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>Draw a card</p></div>}
                    </div>
                </div>

                 <div className="flex flex-col items-center gap-2">
                    <h2 className="font-headline text-2xl">Discard Pile</h2>
                    <div className="relative w-56 h-80">
                        {discardPile.length > 0 ? (
                            <>
                                <CardFace card={discardPile[0]} className="absolute w-full h-full" />
                                 {discardPile.length > 1 && <div className="absolute top-1 left-1 -z-10 w-full h-full"><CardFace card={discardPile[1]} className="w-full h-full opacity-80" /></div>}
                                 {discardPile.length > 2 && <div className="absolute top-2 left-2 -z-20 w-full h-full"><CardFace card={discardPile[2]} className="w-full h-full opacity-60" /></div>}
                            </>
                        ) : <div className="h-80 w-56 flex items-center justify-center rounded-xl border-2 border-dashed bg-muted/50"><p>Empty</p></div>}
                    </div>
                    <p>{discardPile.length} cards in discard</p>
                </div>
            </div>

             {/* Actions */}
             <div className="flex flex-col items-center gap-4">
                <h2 className="font-headline text-2xl">Game Actions</h2>
                <div className="flex flex-col gap-2 w-48">
                    <Button onClick={() => handleDealCards(2)} variant="secondary">Deal 2 Cards</Button>
                    <Button onClick={() => handleDealCards(5)} variant="secondary">Deal 5 Cards</Button>
                    <Button onClick={() => handleDealCards(7)} variant="secondary">Deal 7 Cards</Button>
                </div>
                <Separator className="my-4 w-48"/>
                <Button onClick={handleShuffleAll} size="lg" variant="outline" className="w-48">
                    <Shuffle className="mr-2"/> Reshuffle All
                </Button>
            </div>
        </div>
        
        <Separator className="my-6" />

        {/* Player Hands */}
        <div className="w-full space-y-6">
            <h2 className="text-center font-headline text-3xl">Player Hands</h2>
            {players.length > 0 ? players.map(player => (
                <div key={player.id}>
                    <h3 className="text-xl font-bold mb-2">{player.name}'s Hand ({player.hand.length} cards)</h3>
                    <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg bg-muted/50 p-4 min-h-[14rem]">
                        {player.hand.length > 0 ? player.hand.map((card, index) => (
                            <CardFace key={index} card={card} />
                        )) : <p className="text-muted-foreground">No cards yet. Deal cards to this player.</p>}
                    </div>
                </div>
            )) : (
              <p className="text-center text-muted-foreground">Add some players to get started!</p>
            )}
        </div>
      </div>
    </main>
  );
}

    