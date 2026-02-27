
"use client";

import Link from 'next/link';
import { Zap, ArrowLeft, Globe, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PricingSection } from '@/components/landing/pricing-section';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-black text-foreground selection:bg-primary/30 overflow-x-hidden flex flex-col">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/5 backdrop-blur-3xl border-b border-white/5">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
            <Zap className="text-white w-6 h-6 fill-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase text-white">Forge AI</span>
        </Link>
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white">
            <Link href="/">Back to Home</Link>
          </Button>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 rounded-full shadow-2xl shadow-primary/20 h-11">
            <Link href="/editor">Open Studio</Link>
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-32">
        <PricingSection />
      </main>

      {/* Footer (Simplified) */}
      <footer className="py-24 bg-[#050505] px-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="text-white w-5 h-5 fill-white" />
            </div>
            <span className="font-black text-lg uppercase tracking-widest text-white">Forge AI</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 text-white text-center">
            © 2024 Forge AI Studio. Scalable plans for architects of every level.
          </p>
          <div className="flex items-center gap-4 text-primary/80">
            <Sparkles className="w-3 h-3" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Enterprise Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
