
import { Scoreboard } from '@/components/scoreboard';
import { Suspense } from 'react';

function ByRound() {
    return <Scoreboard gameType="by-round" />;
}

export default function ByRoundPage() {
  return (
    <main className="container mx-auto p-4 md:p-8">
        <Suspense fallback={<div>Loading...</div>}>
            <ByRound />
        </Suspense>
    </main>
  );
}
