'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ListOrdered, Dices, Timer, Home } from 'lucide-react';
import Link from 'next/link';

const modules = [
  { id: 'scoreboard-round', label: 'Round-Based Scoreboard', icon: <ListOrdered /> },
  { id: 'dice-roller', label: 'Dice Roller', icon: <Dices /> },
  { id: 'timer', label: 'Turn Timer', icon: <Timer /> },
];

export default function GameSetupPage() {
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const router = useRouter();

  const handleCheckboxChange = (moduleId: string) => {
    setSelectedModules(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleStartSession = () => {
    const params = new URLSearchParams();
    selectedModules.forEach(id => params.append('modules', id));
    router.push(`/play/arena?${params.toString()}`);
  };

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
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-4xl">Set Up Your Game</CardTitle>
          <CardDescription>Select the tools you need for your game night.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {modules.map(module => (
              <Label
                key={module.id}
                htmlFor={module.id}
                className="flex items-center gap-4 rounded-lg border p-4 transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <Checkbox
                  id={module.id}
                  checked={selectedModules.includes(module.id)}
                  onCheckedChange={() => handleCheckboxChange(module.id)}
                />
                <div className="flex items-center gap-3">
                    <div className="text-primary">{module.icon}</div>
                    <span className="font-medium">{module.label}</span>
                </div>
              </Label>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleStartSession}
            disabled={selectedModules.length === 0}
            className="w-full"
            size="lg"
          >
            Start Game Session
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
