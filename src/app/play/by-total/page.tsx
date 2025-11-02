"use client";

import { Scoreboard } from '@/components/scoreboard';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
import Link from 'next/link';


export default function ByTotalPage() {

  return (
    <main className="container mx-auto p-4 md:p-8 bg-background font-sans">
      <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Home
          </Button>
        </Link>
      </div>
      <div className="pt-16">
         <Scoreboard gameType="by-total" />
      </div>
    </main>
  );
}
