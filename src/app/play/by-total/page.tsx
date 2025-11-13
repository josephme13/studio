
"use client";

import { Scoreboard } from '@/components/scoreboard';
import { Suspense } from 'react';

function ByTotal() {
    return <Scoreboard gameType="by-total" />;
}

export default function ByTotalPage() {

  return (
    <main className="container mx-auto p-4 md:p-8">
        <Suspense fallback={<div>Loading...</div>}>
            <ByTotal />
        </Suspense>
    </main>
  );
}
