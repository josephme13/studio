

import { YahtzeeScoreboard } from '@/components/yahtzee-scoreboard';
import { Suspense } from 'react';

function Yahtzee() {
    return <YahtzeeScoreboard />;
}

export default function YahtzeePage() {
  return (
    <main className="container mx-auto p-4 md:p-8">
        <Suspense fallback={<div>Loading...</div>}>
            <Yahtzee />
        </Suspense>
    </main>
  );
}
