
"use client";

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, Zap, Box, Cpu, Layers, Globe, MousePointer2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Cinematic transforms
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  
  const scale = useTransform(smoothProgress, [0, 0.3], [1, 0.8]);
  const rotateX = useTransform(smoothProgress, [0, 0.4], [0, 45]);
  const opacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);
  const y = useTransform(smoothProgress, [0, 0.5], [0, -200]);
  
  const canvasScale = useTransform(smoothProgress, [0.1, 0.5], [0.5, 1.2]);
  const canvasRotate = useTransform(smoothProgress, [0.1, 0.5], [20, 0]);
  const canvasOpacity = useTransform(smoothProgress, [0.1, 0.2, 0.8, 0.95], [0, 1, 1, 0]);

  const textY = useTransform(smoothProgress, [0.3, 0.6], [100, 0]);
  const textOpacity = useTransform(smoothProgress, [0.3, 0.45], [0, 1]);

  return (
    <div ref={containerRef} className="relative bg-background text-foreground h-[500vh]">
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/50 backdrop-blur-xl border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="text-white w-6 h-6 fill-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">Forge AI</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
          <Link href="#" className="hover:text-primary transition-colors">Showcase</Link>
          <Link href="#" className="hover:text-primary transition-colors">Technology</Link>
          <Link href="#" className="hover:text-primary transition-colors">Docs</Link>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 rounded-full shadow-2xl shadow-primary/20 h-12">
            <Link href="/editor">Launch Studio <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>
      </nav>

      {/* Cinematic Scroll Viewport */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden perspective-1000 bg-mesh">
        
        {/* Initial Hero Content */}
        <motion.div 
          style={{ scale, rotateX, opacity, y }}
          className="absolute z-20 text-center space-y-8 px-6"
        >
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.4em]">
            <Sparkles className="w-4 h-4" />
            Infinite UI Canvas
          </div>
          <h1 className="text-8xl md:text-[14rem] font-black tracking-tighter leading-[0.8] uppercase">
            FORGE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">FUTURE</span>
          </h1>
          <p className="text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            The world's first cinematic AI design engine. <br />Design with the speed of thought.
          </p>
        </motion.div>

        {/* 3D Canvas Scene */}
        <motion.div 
          style={{ scale: canvasScale, rotateX: canvasRotate, opacity: canvasOpacity }}
          className="relative w-full max-w-7xl aspect-video preserve-3d"
        >
          {/* Main Interface Preview */}
          <div className="absolute inset-0 bg-card/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_0_150px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="h-12 border-b border-white/5 bg-white/5 flex items-center px-6 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                <div className="w-3 h-3 rounded-full bg-green-500/20" />
              </div>
              <div className="mx-auto text-[10px] font-black tracking-widest uppercase opacity-30">FORGE-ENGINE-RUNTIME</div>
            </div>
            
            <div className="p-12 h-full bg-[#080709] canvas-grid relative overflow-hidden">
              {/* Floating UI Elements */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-20 left-20 w-64 h-80 bg-primary/10 border border-primary/20 rounded-3xl p-6 backdrop-blur-md"
              >
                <div className="w-12 h-12 bg-primary rounded-xl mb-6 shadow-lg shadow-primary/30 flex items-center justify-center">
                  <Cpu className="text-white w-6 h-6" />
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-3/4 bg-white/20 rounded-full" />
                  <div className="h-4 w-1/2 bg-white/10 rounded-full" />
                  <div className="pt-8 grid grid-cols-2 gap-2">
                    <div className="h-10 bg-primary/20 rounded-xl" />
                    <div className="h-10 bg-white/5 rounded-xl" />
                  </div>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 30, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-20 right-20 w-80 h-96 bg-secondary/10 border border-secondary/20 rounded-3xl p-8 backdrop-blur-md"
              >
                <div className="flex justify-between items-center mb-10">
                  <div className="h-6 w-1/3 bg-white/30 rounded-full" />
                  <Layers className="text-secondary w-6 h-6" />
                </div>
                <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-white/5" />
                      <div className="flex-1 space-y-2">
                         <div className="h-3 w-full bg-white/10 rounded-full" />
                         <div className="h-2 w-2/3 bg-white/5 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Central Abstract Shape */}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-96 h-96 bg-primary/20 blur-[120px] rounded-full animate-pulse" />
                 <Box className="w-48 h-48 text-primary opacity-20 animate-[spin_10s_linear_infinite]" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Transitioning Section Text */}
        <motion.div 
          style={{ y: textY, opacity: textOpacity }}
          className="absolute z-30 bottom-24 text-center max-w-4xl"
        >
          <h2 className="text-6xl md:text-9xl font-black tracking-tighter uppercase leading-none">
            UNLEASH <br /> <span className="text-primary">CREATIVITY.</span>
          </h2>
          <p className="mt-8 text-xl text-muted-foreground font-medium uppercase tracking-widest">
            The boundaries of design have been dissolved.
          </p>
        </motion.div>
      </div>

      {/* Feature Blocks */}
      <section className="relative z-50 bg-[#020202] py-40 px-8">
        <div className="max-w-7xl mx-auto space-y-40">
          
          <div className="grid md:grid-cols-2 gap-24 items-center">
            <div className="space-y-8">
               <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                 <Globe className="text-primary w-8 h-8" />
               </div>
               <h3 className="text-6xl font-black uppercase tracking-tighter">Instant <br />Deployment</h3>
               <p className="text-xl text-muted-foreground leading-relaxed">
                 Every design forged in the studio is production-ready. One click to export or publish to the edge.
               </p>
               <Button variant="outline" className="h-14 px-8 rounded-full border-primary/20 text-primary font-bold uppercase tracking-widest hover:bg-primary/5">
                 Learn about the Engine
               </Button>
            </div>
            <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 rounded-[4rem] border border-white/5 relative overflow-hidden group">
               <div className="absolute inset-0 bg-mesh opacity-50" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <Cpu className="w-40 h-40 text-white/10 group-hover:scale-110 transition-transform duration-700" />
               </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-24 items-center md:flex-row-reverse">
             <div className="aspect-square bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-[4rem] border border-white/5 relative overflow-hidden order-2 md:order-1">
               <div className="absolute inset-0 canvas-grid opacity-20" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <MousePointer2 className="w-40 h-40 text-white/10" />
               </div>
            </div>
            <div className="space-y-8 order-1 md:order-2">
               <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center">
                 <Layers className="text-secondary w-8 h-8" />
               </div>
               <h3 className="text-6xl font-black uppercase tracking-tighter">Multimodal <br />Precision</h3>
               <p className="text-xl text-muted-foreground leading-relaxed">
                 Combine the power of LLMs with pixel-perfect manual control. The perfect synergy of machine and man.
               </p>
               <Button variant="outline" className="h-14 px-8 rounded-full border-secondary/20 text-secondary font-bold uppercase tracking-widest hover:bg-secondary/5">
                 Explore the Canvas
               </Button>
            </div>
          </div>

        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-60 text-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-40" />
        <div className="relative z-10 space-y-12">
           <h2 className="text-7xl md:text-[12rem] font-black tracking-tighter uppercase leading-[0.8]">
             READY TO <br /> <span className="text-primary">FORGE?</span>
           </h2>
           <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button asChild size="lg" className="h-20 px-12 text-2xl font-black bg-primary hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/30 group">
                <Link href="/editor">
                  Enter Studio
                  <ArrowRight className="ml-3 w-7 h-7 group-hover:translate-x-2 transition-transform" />
                </Link>
              </Button>
           </div>
        </div>
      </section>

      <footer className="py-20 border-t border-border/50 bg-black px-12 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <Zap className="text-primary w-5 h-5 fill-primary" />
            </div>
            <span className="font-black text-sm uppercase tracking-widest">Forge AI Studio</span>
          </div>
          <div className="flex gap-10 text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-primary transition-colors">GitHub</Link>
            <Link href="#" className="hover:text-primary transition-colors">Discord</Link>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-30">© 2024 Forge AI. Built for the next web.</p>
        </div>
      </footer>
    </div>
  );
}
