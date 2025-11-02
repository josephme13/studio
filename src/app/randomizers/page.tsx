
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Home, Repeat, CircleDollarSign, Trash2, Plus, ArrowRight, Star } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function CoinFlip() {
  const [result, setResult] = useState<'Heads' | 'Tails' | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    // Add CSS for the 3D flip effect
    const style = document.createElement('style');
    style.innerHTML = `
      .backface-hidden {
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    }
  }, []);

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

function WheelSpinner() {
  const [options, setOptions] = useState<string[]>(['Player 1', 'Player 2', 'Player 3', 'Player 4']);
  const [newOption, setNewOption] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  
  const wheelColors = ['#FFC107', '#FF5722', '#4CAF50', '#2196F3', '#9C27B0', '#E91E63', '#00BCD4', '#FF9800'];
  const wheelRef = useRef<SVGSVGElement>(null);

  const handleAddOption = () => {
    if (newOption.trim() && !options.includes(newOption.trim())) {
      setOptions([...options, newOption.trim()]);
      setNewOption('');
    }
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };
  
  const handleSpin = () => {
    if (isSpinning || options.length < 2) return;

    setIsSpinning(true);
    setWinner(null);
    const newRotation = rotation + Math.floor(Math.random() * 360) + 360 * 5; // Spin at least 5 times
    setRotation(newRotation);

    setTimeout(() => {
      const numOptions = options.length;
      const degreesPerOption = 360 / numOptions;
      const finalAngle = newRotation % 360;
      
      // The pointer is at 270 degrees (pointing down). We need to find which segment is under it.
      const pointerAngle = 270;
      
      // Calculate the effective angle of the wheel's "0" position after rotation.
      const effectiveAngle = (360 - finalAngle + pointerAngle) % 360;
      
      const winnerIndex = Math.floor(effectiveAngle / degreesPerOption);
      
      setWinner(options[winnerIndex]);
      setIsSpinning(false);
    }, 6000); // Corresponds to the animation duration
  };

  const segmentPath = (index: number, total: number) => {
      if (total === 0) return '';
      const angle = 360 / total;
      const startAngle = index * angle;
      const endAngle = startAngle + angle;
      const largeArc = angle > 180 ? 1 : 0;
      
      const start = {
          x: 150 + 140 * Math.cos(Math.PI * startAngle / 180),
          y: 150 + 140 * Math.sin(Math.PI * startAngle / 180)
      };
      const end = {
          x: 150 + 140 * Math.cos(Math.PI * endAngle / 180),
          y: 150 + 140 * Math.sin(Math.PI * endAngle / 180)
      };
      
      return `M150,150 L${start.x},${start.y} A140,140 0 ${largeArc},1 ${end.x},${end.y} Z`;
  };

  const textPosition = (index: number, total: number) => {
    if (total === 0) return { x: 0, y: 0 };
    const angle = 360 / total;
    const midAngle = index * angle + angle / 2;
    const radius = 90;
    return {
      x: 150 + radius * Math.cos(Math.PI * midAngle / 180),
      y: 150 + radius * Math.sin(Math.PI * midAngle / 180)
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle>Options</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex w-full items-center space-x-2">
                    <Input
                        type="text"
                        placeholder="Add an option"
                        value={newOption}
                        onChange={(e) => setNewOption(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddOption()}
                    />
                    <Button onClick={handleAddOption}>
                        <Plus className="mr-2 h-4 w-4" /> Add
                    </Button>
                </div>
                <ul className="space-y-2">
                    {options.map((option, index) => (
                        <li key={index} className="flex items-center justify-between bg-secondary p-2 rounded-md">
                            <span className="font-medium truncate pr-2">{option}</span>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveOption(index)}>
                                <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>

        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center justify-center text-2xl gap-2">
                    <Star /> Wheel Spinner
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                <div className="relative w-[300px] h-[300px] flex items-center justify-center">
                    <div 
                        className="absolute w-full h-full transition-transform duration-[6000ms]"
                        style={{ transform: `rotate(${rotation}deg)`, transitionTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }}
                    >
                      <svg ref={wheelRef} viewBox="0 0 300 300" className="w-full h-full">
                          <g>
                              {options.map((option, index) => (
                                  <g key={index}>
                                      <path d={segmentPath(index, options.length)} fill={wheelColors[index % wheelColors.length]} />
                                      <text 
                                          {...textPosition(index, options.length)}
                                          fill="white"
                                          textAnchor="middle"
                                          dominantBaseline="middle"
                                          className="font-bold text-sm pointer-events-none"
                                          transform={`rotate(${index * (360/options.length) + (360/options.length)/2 + 90} ${textPosition(index, options.length).x} ${textPosition(index, options.length).y})`}
                                      >
                                          {option.length > 10 ? option.substring(0,9) + '...' : option}
                                      </text>
                                  </g>
                              ))}
                          </g>
                      </svg>
                    </div>
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2" style={{clipPath: 'polygon(50% 100%, 0 0, 100% 0)'}}>
                      <div className="w-8 h-8 bg-primary"></div>
                    </div>
                </div>

                {winner && !isSpinning && (
                    <div className="text-center">
                        <p className="text-xl text-muted-foreground">The winner is...</p>
                        <p className="font-headline text-5xl font-bold text-primary">{winner}</p>
                    </div>
                )}
                
                <Button onClick={handleSpin} disabled={isSpinning || options.length < 2} size="lg">
                    {isSpinning ? 'Spinning...' : 'Spin the Wheel!'}
                </Button>
                {winner && !isSpinning && (
                  <Button onClick={handleSpin} variant="outline">
                      <Repeat className="mr-2"/> Spin Again
                  </Button>
                )}
            </CardContent>
        </Card>
    </div>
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

      <Tabs defaultValue="coin-flip" className="w-full max-w-6xl">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="coin-flip"><CircleDollarSign className="mr-2"/>Coin Flip</TabsTrigger>
            <TabsTrigger value="wheel-spinner"><Star className="mr-2"/>Wheel Spinner</TabsTrigger>
        </TabsList>
        <TabsContent value="coin-flip" className="mt-6 flex justify-center">
            <CoinFlip />
        </TabsContent>
        <TabsContent value="wheel-spinner" className="mt-6">
            <WheelSpinner />
        </TabsContent>
      </Tabs>
    </main>
  );
}
