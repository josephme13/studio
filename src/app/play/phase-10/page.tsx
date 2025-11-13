

import { Phase10Scoreboard } from '@/components/phase10-scoreboard';
import { Suspense } from 'react';

function Phase10() {
    return <Phase10Scoreboard />;
}

export default function Phase10Page() {
  return (
    <main className="container mx-auto p-4 md:p-8">
        <Suspense fallback={<div>Loading...</div>}>
            <Phase10 />
        </Suspense>
    </main>
  );
}
