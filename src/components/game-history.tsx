'use client';

import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Frown } from 'lucide-react';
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

const GameHistoryLoader = () => (
    <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
    </div>
);

export function GameHistory() {
    const { user } = useUser();
    const firestore = useFirestore();

    const gamesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, `users/${user.uid}/games`),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: games, isLoading, error } = useCollection(gamesQuery);

    if (isLoading) {
        return <GameHistoryLoader />;
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Could not load game history. Please try again later.</AlertDescription>
            </Alert>
        );
    }

    if (!games || games.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <Frown className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Games Played Yet</h3>
                <p className="mb-4 mt-2 text-sm text-muted-foreground">
                    Your past games will appear here once you've completed one.
                </p>
                <Link href="/play/by-round" passHref>
                    <Button>Start a New Game</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {games.map((game) => (
                <Link key={game.id} href={`/history/${game.id}`} passHref>
                    <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-md">
                        <CardHeader>
                            <CardTitle className="flex justify-between items-center">
                                <span>Game from {new Date(game.createdAt.seconds * 1000).toLocaleDateString()}</span>
                                <span className="text-sm font-normal text-muted-foreground">
                                    {new Date(game.createdAt.seconds * 1000).toLocaleTimeString()}
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Player</TableHead>
                                        <TableHead className="text-right">Final Score</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {game.players.map((player: any) => (
                                        <TableRow key={player.id}>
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
                                            <TableCell className="text-right font-bold text-lg text-primary">
                                                {player.scores.reduce((a: number, b: number) => a + b, 0)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
