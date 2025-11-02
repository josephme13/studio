
export interface Card {
  id: string;
  display: string;
  suit: 'spades' | 'hearts' | 'clubs' | 'diamonds' | 'wild';
  value: string;
  color: 'red' | 'black' | 'multi';
  type: 'normal' | 'action' | 'wild' | 'custom';
}

export interface Deck {
  id: string;
  name: string;
  type: 'standard' | 'uno' | 'custom';
  cards: Card[];
  createdBy?: string;
  createdAt?: Date;
}

const SUITS: Array<'spades' | 'hearts' | 'clubs' | 'diamonds'> = ['spades', 'hearts', 'clubs', 'diamonds'];
const VALUES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const DISPLAY_MAP: Record<string, string> = {
    'A': 'A', 'K': 'K', 'Q': 'Q', 'J': 'J', '10': '10', '9': '9', '8': '8', '7': '7', '6': '6', '5': '5', '4': '4', '3': '3', '2': '2',
    'spades': '♠', 'hearts': '♥', 'clubs': '♣', 'diamonds': '♦'
};


export const standardDeck: Card[] = SUITS.flatMap(suit =>
  VALUES.map(value => {
    const color = (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
    return {
      id: `${value}-${suit}`,
      display: `${DISPLAY_MAP[value]}${DISPLAY_MAP[suit]}`,
      suit: suit,
      value: value,
      color: color,
      type: 'normal' as 'normal',
    };
  })
);
