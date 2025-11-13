import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { Sidebar, SidebarProvider, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { LayoutGrid, ListOrdered, Target, Trophy, LogOut, History, User as UserIcon } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ScoreMaster',
  description: 'A simple, intuitive scoreboard app for tracking game scores.',
};

function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="block">
          <h1 className="font-headline text-2xl font-bold text-primary px-2">
            ScoreMaster
          </h1>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton href="/play/by-round" asChild>
              <Link href="/play/by-round">
                <ListOrdered />
                Round-Based
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton href="/play/by-total" asChild>
              <Link href="/play/by-total">
                <Trophy />
                Points-Based
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton href="/play/phase-10" asChild>
              <Link href="/play/phase-10">
                <Target />
                Phase 10
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton href="/play/yahtzee" asChild>
              <Link href="/play/yahtzee">
                <LayoutGrid />
                Yahtzee
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
       <SidebarFooter className="flex flex-col gap-2">
         <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/history" asChild>
                <Link href="/history">
                  <History />
                  Game History
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="/login" asChild>
                <Link href="/login">
                  <UserIcon />
                  Profile
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Georgia:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <FirebaseClientProvider>
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
              <header className="flex h-12 items-center justify-between border-b bg-background px-4 md:hidden">
                 <Link href="/">
                    <h1 className="font-headline text-xl font-bold text-primary">ScoreMaster</h1>
                  </Link>
                <SidebarTrigger />
              </header>
              {children}
              <Toaster />
            </SidebarInset>
          </SidebarProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
