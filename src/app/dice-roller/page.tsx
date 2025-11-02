
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dices } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DiceRollerPage() {
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [sides, setSides] = useState<number>(6);

  const handleRollDice = (numSides: number) => {
    setSides(numSides);
    setRolling(true);
    setDiceResult(null);
    setTimeout(() => {
        const result = Math.floor(Math.random() * numSides) + 1;
        setDiceResult(result);
        setRolling(false);
    }, 500);
  };

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-headline flex items-center justify-center gap-2 text-3xl">
            <Dices /> Dice Roller
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <div className="flex h-48 w-48 items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary/10">
            {rolling ? (
              <div className="animate-spin">
                <Dices className="h-24 w-24 text-primary" />
              </div>
            ) : diceResult !== null ? (
              <div className="font-headline text-8xl font-bold text-primary">{diceResult}</div>
            ) : (
              <div className="text-muted-foreground">d{sides}</div>
            )}
          </div>
          <div className="grid w-full grid-cols-3 gap-2">
            <Button onClick={() => handleRollDice(4)} variant="outline" size="lg" className={cn(sides === 4 && 'bg-accent')}>d4</Button>
            <Button onClick={() => handleRollDice(6)} variant="outline" size="lg" className={cn(sides === 6 && 'bg-accent')}>d6</Button>
            <Button onClick={() => handleRollDice(8)} variant="outline" size="lg" className={cn(sides === 8 && 'bg-accent')}>d8</Button>
            <Button onClick={() => handleRollDice(10)} variant="outline" size="lg" className={cn(sides === 10 && 'bg-accent')}>d10</Button>
            <Button onClick={() => handleRollDice(12)} variant="outline" size="lg" className={cn(sides === 12 && 'bg-accent')}>d12</Button>
            <Button onClick={() => handleRollDice(20)} variant="outline" size="lg" className={cn(sides === 20 && 'bg-accent')}>d20</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
