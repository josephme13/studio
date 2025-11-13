'use client';

import { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase, useUser, initiateEmailSignUp, initiateEmailSignIn } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup, signInAnonymously, signOut } from 'firebase/auth';
import { ChromeIcon, LogOut } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


function UserProfile() {
    const { user } = useUser();
    const { auth } = useFirebase();

    if (!user) return null;

    return (
         <Card className="w-full max-w-sm">
             <CardHeader className="text-center items-center">
                <Avatar className="h-20 w-20 mb-4">
                    <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
                    <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <CardTitle className="text-2xl">{user.displayName ?? 'Anonymous User'}</CardTitle>
                <CardDescription>{user.email}</CardDescription>
             </CardHeader>
             <CardContent>
                <p className="text-sm text-muted-foreground">
                    UID: {user.uid}
                </p>
                <p className="text-sm text-muted-foreground">
                    Provider: {user.providerData[0]?.providerId}
                </p>
             </CardContent>
             <CardFooter>
                <Button variant="outline" className="w-full" onClick={() => signOut(auth!)}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
             </CardFooter>
         </Card>
    )
}


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const { toast } = useToast();
  const { auth } = useFirebase();
  const { user, isUserLoading } = useUser();
  
  const handleEmailAuth = () => {
    if (!auth) return;
    if (isSigningUp) {
      initiateEmailSignUp(auth, email, password);
    } else {
      initiateEmailSignIn(auth, email, password);
    }
  };
  
  const handleGoogleSignIn = () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).catch(error => {
      toast({
        variant: "destructive",
        title: "Google Sign-In Failed",
        description: error.message,
      });
    });
  };

  const handleAnonymousSignIn = () => {
    if (!auth) return;
    signInAnonymously(auth).catch(error => {
      toast({
        variant: "destructive",
        title: "Anonymous Sign-In Failed",
        description: error.message,
      });
    });
  };

  if (isUserLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <Skeleton className="h-64 w-full max-w-sm" />
      </div>
    );
  }
  
  if (user) {
    return (
      <main className="container mx-auto flex flex-col items-center justify-center p-4">
        <UserProfile />
      </main>
    )
  }

  return (
    <main className="container mx-auto flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{isSigningUp ? 'Create an Account' : 'Welcome Back'}</CardTitle>
          <CardDescription>
            {isSigningUp ? 'Enter your details to get started.' : 'Sign in to access your scoreboard.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button onClick={handleEmailAuth} className="w-full">
            {isSigningUp ? 'Sign Up' : 'Sign In'}
          </Button>
          
          <Separator className="my-2" />

          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
            <ChromeIcon className="mr-2 h-4 w-4" />
            Sign in with Google
          </Button>

          <Button variant="secondary" className="w-full" onClick={handleAnonymousSignIn}>
            Sign in Anonymously
          </Button>

          <div className="mt-4 text-center text-sm">
            {isSigningUp ? (
              <>
                Already have an account?{' '}
                <button onClick={() => setIsSigningUp(false)} className="underline">
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <button onClick={() => setIsSigningUp(true)} className="underline">
                  Sign up
                </button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
