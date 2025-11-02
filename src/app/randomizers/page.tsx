
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, Repeat, CircleDollarSign } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function CoinFlip() {
  const [result, setResult] = useState<'Heads' | 'Tails' | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);

  const handleFlip = () => {
    if (isFlipping) return;

    setIsFlipping(true);
    setResult(null);

    setTimeout(() => {
      const flipResult = Math.random() < 0.5 ? 'Heads' : 'Tails';
      setResult(flipResult);
      setIsFlipping(false);
    }, 1500);
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-center text-2xl gap-2">
          <CircleDollarSign /> Coin Flip
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div 
          className="relative w-48 h-48 flex items-center justify-center cursor-pointer"
          onClick={handleFlip}
        >
          <div
            className={cn(
              "absolute w-full h-full rounded-full bg-yellow-400 border-4 border-yellow-600 flex items-center justify-center transition-transform duration-1000",
              isFlipping && "animate-[spin_1.5s_ease-out]"
            )}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="absolute w-full h-full backface-hidden flex items-center justify-center">
              <CircleDollarSign className="w-24 h-24 text-yellow-700" />
            </div>
            <div className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] flex items-center justify-center">
               <span className="text-5xl font-bold text-yellow-700">?</span>
            </div>
          </div>
        </div>

        {result && !isFlipping && (
          <div className="text-center">
            <p className="text-xl text-muted-foreground">The result is...</p>
            <p className="font-headline text-5xl font-bold text-primary">{result}</p>
          </div>
        )}

        <Button onClick={handleFlip} disabled={isFlipping} size="lg">
          {isFlipping ? 'Flipping...' : 'Flip Coin'}
        </Button>
        {result && !isFlipping && (
            <Button onClick={handleFlip} variant="outline">
                <Repeat className="mr-2"/> Flip Again
            </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function RandomizersPage() {
  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Home
          </Button>
        </Link>
      </div>

      <div className="w-full max-w-lg">
        {/* For now we will only show the coin flip, but this is where you could add tabs for other randomizers */}
        <CoinFlip />
      </div>
    </main>
  );
}

// Add CSS for the 3D flip effect
const style = document.createElement('style');
style.innerHTML = `
  .backface-hidden {
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
`;
document.head.appendChild(style);

