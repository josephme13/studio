
'use client';

import { Card as CardType } from '@/lib/decks';
import { cn } from '@/lib/utils';
import { Lock } from 'lucide-react';

interface PlayingCardProps {
  card: CardType;
  isFaceDown?: boolean;
  className?: string;
}

export function PlayingCard({
  card,
  isFaceDown = false,
  className,
}: PlayingCardProps) {
  if (isFaceDown) {
    return (
      <div
        className={cn(
          'flex h-36 w-24 items-center justify-center rounded-lg border-2 border-primary bg-primary/20 p-2 shadow-md',
          className
        )}
      >
        <Lock className="h-8 w-8 text-primary/50" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-36 w-24 flex-col justify-between rounded-lg border-2 bg-card p-2 text-center font-bold shadow-md',
        card.color === 'red' ? 'text-red-500' : 'text-black',
        'dark:text-white',
        card.color === 'red' && 'dark:text-red-400',
        className
      )}
    >
      <div className="text-left text-2xl">{card.display}</div>
      <div className="text-center text-4xl">{card.display.slice(1)}</div>
      <div className="text-right text-2xl [transform:rotate(180deg)]">
        {card.display}
      </div>
    </div>
  );
}

interface CardStackProps {
  cards: CardType[];
  isFaceDown?: boolean;
  onClick?: () => void;
}

export function CardStack({ cards, isFaceDown, onClick }: CardStackProps) {
  if (cards.length === 0) {
    return <EmptyCardSlot />;
  }

  const topCard = cards[cards.length - 1];

  return (
    <div
      className="relative h-36 w-24 cursor-pointer"
      onClick={onClick}
      title={isFaceDown ? 'Draw Card' : 'Discard Pile'}
    >
      {cards.slice(0, 5).map((_, index) => (
        <div
          key={index}
          className="absolute h-36 w-24 rounded-lg border-2 border-primary bg-primary/20 shadow-md"
          style={{ bottom: index * 2, right: index * 2 }}
        />
      ))}
      <div className="absolute inset-0">
        <PlayingCard card={topCard} isFaceDown={isFaceDown} />
      </div>
    </div>
  );
}

export function EmptyCardSlot({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex h-36 w-24 items-center justify-center rounded-lg border-2 border-dashed bg-muted/50',
        className
      )}
    />
  );
}
