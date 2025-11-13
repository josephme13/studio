
'use client';

import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FolderOpen, Gamepad2, LayoutGrid, ListOrdered, Target, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMemo } from 'react';

type SavedGame = {
    id: string;
    name: string;
    updatedAt: Timestamp;
};

type SavedGameState = SavedGame & { gameType: 'by-round' | 'by-total' };
type SavedPhase10Game = SavedGame;
type SavedYahtzeeGame = SavedGame;

const GameTypeIcon = ({ type }: { type: string }) => {
    switch (type) {
        case 'by-round': return <ListOrdered className="w-6 h-6" />;
        case 'by-total': return <Trophy className="w-6 h-6" />;
        case 'phase-10': return <Target className="w-6 h-6" />;
        case 'yahtzee': return <LayoutGrid className="w-6 h-6" />;
        default: return <Gamepad2 className="w-6 h-6" />;
    }
}

const GameTypeLink = ({ type }: { type: string }) => {
    switch (type) {
        case 'by-round': return '/play/by-round';
        case 'by-total': return '/play/by-total';
        case 'phase-10': return '/play/phase-10';
        case 'yahtzee': return '/play/yahtzee';
        default: return '/';
    }
}

const SavedGamesLoader = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
    </div>
);

export default function SavedGamesList() {
    const { user } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    const gameStatesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `users/${user.uid}/game-states`), orderBy('updatedAt', 'desc'));
    }, [user, firestore]);

    const phase10GamesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `users/${user.uid}/phase10-games`), orderBy('updatedAt', 'desc'));
    }, [user, firestore]);

    const yahtzeeGamesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `users/${user.uid}/yahtzee-games`), orderBy('updatedAt', 'desc'));
    }, [user, firestore]);

    const { data: gameStates, isLoading: loading1 } = useCollection<SavedGameState>(gameStatesQuery);
    const { data: phase10Games, isLoading: loading2 } = useCollection<SavedPhase10Game>(phase10GamesQuery);
    const { data: yahtzeeGames, isLoading: loading3 } = useCollection<SavedYahtzeeGame>(yahtzeeGamesQuery);
    
    const allSavedGames = useMemo(() => {
        const combined = [
            ...(gameStates?.map(g => ({ ...g, type: g.gameType })) || []),
            ...(phase10Games?.map(g => ({ ...g, type: 'phase-10' })) || []),
            ...(yahtzeeGames?.map(g => ({ ...g, type: 'yahtzee' })) || [])
        ];
        return combined.sort((a, b) => b.updatedAt.seconds - a.updatedAt.seconds);
    }, [gameStates, phase10Games, yahtzeeGames]);

    if (loading1 || loading2 || loading3) {
        return <SavedGamesLoader />;
    }
    
    if (!user) {
        return (
             <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Sign In to Save Games</h3>
                <p className="mb-4 mt-2 text-sm text-muted-foreground">
                   Your in-progress games will appear here once you sign in and save one.
                </p>
                <Link href="/login" passHref>
                    <Button>Sign In</Button>
                </Link>
            </div>
        )
    }

    if (allSavedGames.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No Saved Games Found</h3>
                <p className="mb-4 mt-2 text-sm text-muted-foreground">
                    Start a game and hit "Save" to resume it from here later.
                </p>
                 <Link href="/" passHref>
                    <Button variant="outline">Start a New Game</Button>
                </Link>
            </div>
        );
    }

    const handleLoadGame = (gameType: string) => {
        router.push(GameTypeLink({ type: gameType }));
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allSavedGames.map(game => (
                <Card key={game.id}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                           <GameTypeIcon type={game.type} />
                           {game.name}
                        </CardTitle>
                        <CardDescription>
                            Last saved: {new Date(game.updatedAt.seconds * 1000).toLocaleString()}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Link href={{ pathname: GameTypeLink({ type: game.type }), query: { load: game.id } }} passHref>
                            <Button className="w-full">Resume Game</Button>
                        </Link>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
