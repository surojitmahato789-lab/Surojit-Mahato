import React from 'react';
import BottomNav from './BottomNav';
import { useStore } from '../store/useStore';
import { Wind, Trophy, Globe } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { earthScore } = useStore();

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans pb-24">
      {/* Universal Content Wrapper */}
      <main className="flex-1 max-w-lg mx-auto w-full relative">
        {children}
      </main>

      {/* Navigation */}
      <BottomNav />
    </div>
  );
}

