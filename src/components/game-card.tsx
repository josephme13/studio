
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

type GameCardProps = {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
};

export function GameCard({ href, icon, title, description }: GameCardProps) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-lg group-hover:-translate-y-1">
        <CardHeader className="flex flex-col items-center text-center">
          <div className="mb-4 text-primary">{icon}</div>
          <CardTitle className="font-headline">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center text-sm font-medium text-primary">
          Select <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </CardContent>
      </Card>
    </Link>
  );
}
