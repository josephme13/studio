"use client";

import { useState, useMemo } from 'react';
import {
  generateScoreInsights,
  type GenerateScoreInsightsOutput,
} from '@/ai/flows/generate-score-insights';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Trash2,
  Users,
  PlusCircle,
  Undo,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { Separator } from './ui/separator';

type Player = {
  id: number;
  name: string;
  scores: number[];
};

export function Scoreboard() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [gameRules, setGameRules] = useState('');
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isLoadingAiInsights, setIsLoadingAiInsights] = useState(false);
  const [showInsightsDialog, setShowInsightsDialog] = useState(false);
  const { toast } = useToast();

  const numRounds = useMemo(() => (players.length > 0 ? players[0].scores.length : 0), [players]);

  const handleAddPlayer = () => {
    if (newPlayerName.trim() !== '') {
      const newPlayer: Player = {
        id: Date.now(),
        name: newPlayerName.trim(),
        scores: Array(numRounds).fill(0),
      };
      setPlayers([...players, newPlayer]);
      setNewPlayerName('');
    }
  };

  const handleRemovePlayer = (playerId: number) => {
    setPlayers(players.filter((p) => p.id !== playerId));
  };

  const handleScoreChange = (playerIndex: number, roundIndex: number, value: string) => {
    const newPlayers = [...players];
    const score = parseInt(value, 10);
    newPlayers[playerIndex].scores[roundIndex] = isNaN(score) ? 0 : score;
    setPlayers(newPlayers);
  };

  const handleAddRound = () => {
    if (players.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Players',
        description: 'Please add at least one player before adding a round.',
      });
      return;
    }
    setPlayers(players.map((p) => ({ ...p, scores: [...p.scores, 0] })));
  };

  const handleRemoveLastRound = () => {
    if (numRounds > 0) {
      setPlayers(players.map((p) => ({ ...p, scores: p.scores.slice(0, -1) })));
    }
  };

  const handleGetAiInsights = async () => {
    if (players.length === 0) {
        toast({
            variant: "destructive",
            title: "Cannot generate insights",
            description: "Add some players and scores first.",
        });
        return;
    }

    setIsLoadingAiInsights(true);
    setShowInsightsDialog(true);
    setAiInsights('');

    try {
      const playerNames = players.map((p) => p.name);
      const scores = players.map((p) => p.scores);
      const result: GenerateScoreInsightsOutput = await generateScoreInsights({
        playerNames,
        scores,
        gameRules,
      });
      setAiInsights(result.insights);
    } catch (error) {
      console.error(error);
      setAiInsights('Failed to generate insights. Please check your connection and try again.');
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate AI insights.',
      });
    } finally {
      setIsLoadingAiInsights(false);
    }
  };

  const playerTotals = useMemo(() => {
    return players.map(player => player.scores.reduce((sum, score) => sum + score, 0));
  }, [players]);

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl font-bold text-primary">ScoreMaster</h1>
        <p className="text-muted-foreground mt-2">Track scores for your favorite games with ease.</p>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users />
            Player Setup
          </CardTitle>
          <CardDescription>Add players to the scoreboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex w-full max-w-sm items-center space-x-2">
            <Input
              type="text"
              placeholder="Enter player name"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
              className="font-body"
            />
            <Button onClick={handleAddPlayer}>
              <Plus className="mr-2 h-4 w-4" /> Add Player
            </Button>
          </div>
        </CardContent>
      </Card>

      {players.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Scoreboard</CardTitle>
            <CardDescription>Enter scores for each player per round. Totals are calculated automatically.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px] font-headline">Player</TableHead>
                    {Array.from({ length: numRounds }, (_, i) => (
                      <TableHead key={i} className="text-center font-headline">R{i + 1}</TableHead>
                    ))}
                    <TableHead className="text-right font-headline">Total</TableHead>
                    <TableHead className="w-[50px]"><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player, playerIndex) => (
                    <TableRow key={player.id}>
                      <TableCell className="font-medium font-body">{player.name}</TableCell>
                      {player.scores.map((score, roundIndex) => (
                        <TableCell key={roundIndex}>
                          <Input
                            type="number"
                            className="min-w-[70px] text-center font-body"
                            value={score}
                            onChange={(e) => handleScoreChange(playerIndex, roundIndex, e.target.value)}
                          />
                        </TableCell>
                      ))}
                      <TableCell className="text-right font-bold text-lg text-primary font-body">{playerTotals[playerIndex]}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => handleRemovePlayer(player.id)}>
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                          <span className="sr-only">Remove {player.name}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex-col sm:flex-row gap-2 justify-between items-center">
            <p className="text-sm text-muted-foreground">Manage rounds for all players.</p>
            <div className="flex gap-2">
              <Button onClick={handleAddRound} variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Round
              </Button>
              <Button onClick={handleRemoveLastRound} variant="destructive" disabled={numRounds === 0}>
                <Undo className="mr-2 h-4 w-4" /> Remove Last Round
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles /> AI Game Analysis</CardTitle>
            <CardDescription>Optionally add game rules and get AI-powered insights on the match.</CardDescription>
        </CardHeader>
        <CardContent>
            <Textarea
                placeholder="e.g., 'The game ends when a player reaches 100 points. The player with the lowest score wins.'"
                value={gameRules}
                onChange={(e) => setGameRules(e.target.value)}
                className="font-body"
            />
        </CardContent>
        <CardFooter>
            <Button onClick={handleGetAiInsights} disabled={isLoadingAiInsights}>
                {isLoadingAiInsights ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                Get AI Insights
            </Button>
        </CardFooter>
      </Card>


      <AlertDialog open={showInsightsDialog} onOpenChange={setShowInsightsDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-headline flex items-center gap-2"><Sparkles/> AI Game Analysis</AlertDialogTitle>
            <AlertDialogDescription>
              {isLoadingAiInsights ? (
                <div className="flex justify-center items-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <p className="py-4 whitespace-pre-wrap font-body">{aiInsights}</p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
