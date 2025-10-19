'use server';

/**
 * @fileOverview A flow for generating score insights based on the game's progress.
 *
 * - generateScoreInsights - A function that generates insights about the game.
 * - GenerateScoreInsightsInput - The input type for the generateScoreInsights function.
 * - GenerateScoreInsightsOutput - The return type for the generateScoreInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateScoreInsightsInputSchema = z.object({
  playerNames: z.array(z.string()).describe('The names of the players.'),
  scores: z.array(z.array(z.number())).describe('A 2D array representing the scores for each player in each round.'),
  gameRules: z.string().optional().describe('The rules of the game, if provided.'),
});
export type GenerateScoreInsightsInput = z.infer<
  typeof GenerateScoreInsightsInputSchema
>;

const GenerateScoreInsightsOutputSchema = z.object({
  insights: z.string().describe('AI-generated insights on the game progress.'),
});
export type GenerateScoreInsightsOutput = z.infer<
  typeof GenerateScoreInsightsOutputSchema
>;

export async function generateScoreInsights(
  input: GenerateScoreInsightsInput
): Promise<GenerateScoreInsightsOutput> {
  return generateScoreInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateScoreInsightsPrompt',
  input: {schema: GenerateScoreInsightsInputSchema},
  output: {schema: GenerateScoreInsightsOutputSchema},
  prompt: `You are an AI game analyst providing insights on a game in progress.

  Based on the current scores, player names, and game rules (if provided), provide insightful commentary on the game's progress.
  Comment on who is in the lead, who has gained the most points recently, and any other relevant observations.

  Player Names: {{{playerNames}}}
  Scores: {{{scores}}}
  Game Rules: {{#if gameRules}}{{{gameRules}}}{{else}}No game rules provided.{{/if}}
  
  Insights:`,
});

const generateScoreInsightsFlow = ai.defineFlow(
  {
    name: 'generateScoreInsightsFlow',
    inputSchema: GenerateScoreInsightsInputSchema,
    outputSchema: GenerateScoreInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
