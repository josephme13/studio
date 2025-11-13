import { Scoreboard } from '@/components/scoreboard';

export default function ByRoundPage() {
  return (
    <main className="container mx-auto p-4 md:p-8">
        <Scoreboard gameType="by-round" />
    </main>
  );
}
