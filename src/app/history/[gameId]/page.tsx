'use client';

import { useParams } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Home, Trophy } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const avatars = [
    { name: 'User', icon: 'U' },
    { name: 'Crown', icon: 'C' },
    { name: 'Cat', icon: '😺' },
    { name: 'Dog', icon: '🐶' },
    { name: 'Ghost', icon: '👻' },
    { name: 'Heart', icon: '❤️' },
    { name: 'Rocket', icon: '🚀' },
    { name: 'Star', icon: '⭐' },
  ];

const GameDetailsLoader = () => (
    <Card>
        <CardHeader>
            <Skeleton className="h-8 w-1/2" />
        </CardHeader>
        <CardContent>
            <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </CardContent>
    </Card>
);

export default function GameDetailsPage() {
    const { gameId } = useParams();
    const { user } = useUser();
    const firestore = useFirestore();

    const gameDocRef = useMemoFirebase(() => {
        if (!user || !firestore || !gameId) return null;
        return doc(firestore, `users/${user.uid}/games`, gameId as string);
    }, [user, firestore, gameId]);

    const { data: game, isLoading, error } = useDoc(gameDocRef);

    if (isLoading) {
        return <GameDetailsLoader />;
    }

    if (error) {
        return (
            <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
                <Alert variant="destructive" className="w-full max-w-lg">
                    <AlertTitle>Error Loading Game</AlertTitle>
                    <AlertDescription>
                        There was a problem fetching the game details. It might not exist or you may not have permission to view it.
                    </AlertDescription>
                </Alert>
                 <Link href="/history" passHref>
                    <Button variant="link" className="mt-4">Back to History</Button>
                </Link>
            </main>
        )
    }

    if (!game) {
         return (
            <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
                <Alert className="w-full max-w-lg">
                    <AlertTitle>Game Not Found</AlertTitle>
                    <AlertDescription>
                        This game could not be found.
                    </AlertDescription>
                </Alert>
                <Link href="/history" passHref>
                    <Button variant="link" className="mt-4">Back to History</Button>
                </Link>
            </main>
        )
    }
    
    const playerTotals = game.players.map((player: any) => player.scores.reduce((sum: number, score: number) => sum + score, 0));
    const maxScore = Math.max(...playerTotals);
    const winners = game.players.filter((_: any, index: number) => playerTotals[index] === maxScore);


    return (
        <main className="container mx-auto p-4 md:p-8 bg-background font-sans">
             <div className="absolute top-4 left-4 flex gap-2">
                <Link href="/" passHref>
                    <Button variant="outline">
                        <Home className="mr-2 h-4 w-4" />
                        Home
                    </Button>
                </Link>
                 <Link href="/history" passHref>
                    <Button variant="outline">
                        Back to History
                    </Button>
                </Link>
            </div>
            <div className="space-y-8 max-w-4xl mx-auto">
                <header className="text-center pt-16">
                    <h1 className="font-headline text-5xl font-bold text-primary">Game Details</h1>
                    <p className="text-muted-foreground mt-2">A look back at the game from {new Date(game.createdAt.seconds * 1000).toLocaleDateString()}</p>
                </header>
                
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Trophy/> Final Scoreboard</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                        <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-headline">Player</TableHead>
                                {Array.from({ length: game.numRounds }, (_, i) => (
                                    <TableHead key={i} className="text-center font-headline">R{i + 1}</TableHead>
                                ))}
                                <TableHead className="text-right font-headline">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {game.players.map((player: any, playerIndex: number) => (
                                <TableRow key={player.id} className={winners.some(w => w.id === player.id) ? 'bg-primary/20' : ''}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            <Avatar className={cn('h-8 w-8 text-white', player.color)}>
                                                <AvatarFallback className="bg-transparent">
                                                    {avatars.find(a => a.name === player.avatar)?.icon}
                                                </AvatarFallback>
                                            </Avatar>
                                            {player.name}
                                        </div>
                                    </TableCell>
                                    {player.scores.map((score: number, roundIndex: number) => (
                                        <TableCell key={roundIndex} className="text-center">{score}</TableCell>
                                    ))}
                                    <TableCell className="text-right font-bold text-lg text-primary">{playerTotals[playerIndex]}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}