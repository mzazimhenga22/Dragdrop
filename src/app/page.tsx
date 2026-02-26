
"use client";

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, Zap, Box, Cpu, Layers, Globe, MousePointer2, Command, MessageSquare, Send } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import Three.js scene to avoid hydration issues
const Forge3DScene = dynamic(() => import('@/components/forge-3d-scene'), { 
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-black animate-pulse" />
});

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const [promptValue, setPromptValue] = useState('');
  const [mounted, setMounted] = useState(false);

  // Mouse tracking for prompt bar glow
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!promptRef.current) return;
    const { left, top } = promptRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  // Cinematic transforms
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  
  // Hero Section Transforms
  const heroScale = useTransform(smoothProgress, [0, 0.2], [1, 0.8]);
  const heroRotateX = useTransform(smoothProgress, [0, 0.2], [0, 20]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.2], [0, -50]);
  
  // Chapter 2 Visual Transforms
  const chapter2Opacity = useTransform(smoothProgress, [0.15, 0.3, 0.6, 0.8], [0, 1, 1, 0]);
  const chapter2Scale = useTransform(smoothProgress, [0.15, 0.4], [0.8, 1]);

  // Chapter 3 Storytelling Reveal
  const chapter3Y = useTransform(smoothProgress, [0.6, 0.85], [100, 0]);
  const chapter3Opacity = useTransform(smoothProgress, [0.65, 0.8], [0, 1]);

  if (!mounted) return <div className="bg-black min-h-screen" />;

  return (
    <div ref={containerRef} className="relative bg-[#020202] text-foreground h-[600vh]">
      {/* Fixed Navigation with Refined Glassmorphism */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/20 backdrop-blur-2xl backdrop-saturate-[1.8] border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="text-white w-6 h-6 fill-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">Forge AI</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
          <Link href="#" className="hover:text-primary transition-colors">Showcase</Link>
          <Link href="#" className="hover:text-primary transition-colors">Technology</Link>
          <Link href="#" className="hover:text-primary transition-colors">Pricing</Link>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 rounded-full shadow-2xl shadow-primary/20 h-11">
            <Link href="/editor">Launch Studio <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>
      </nav>

      {/* Cinematic Sticky Viewport */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden bg-black">
        
        {/* THREE.JS BACKGROUND LAYER */}
        <Forge3DScene scrollProgress={smoothProgress} />

        {/* CHAPTER 1: THE VISION & INPUT */}
        <motion.div 
          style={{ scale: heroScale, rotateX: heroRotateX, opacity: heroOpacity, y: heroY }}
          className="relative z-40 text-center space-y-10 px-6 w-full max-w-5xl"
        >
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.4em]"
            >
              <Sparkles className="w-4 h-4" />
              The Next Evolution of UI
            </motion.div>
            <h1 className="text-8xl md:text-[12rem] font-black tracking-tighter leading-[0.8] uppercase">
              FORGE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">FUTURE</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
              Design with the speed of thought. <br />
              <span className="opacity-50">Transmute prompts into production-ready interfaces.</span>
            </p>
          </div>

          {/* DYNAMIC PROMPT INPUT WITH MOUSE GLOW */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="relative max-w-2xl mx-auto group"
            onMouseMove={handleMouseMove}
            ref={promptRef}
          >
            {/* Dynamic Interactive Glow */}
            <motion.div 
              className="absolute pointer-events-none -inset-20 bg-primary/20 blur-[100px] opacity-0 group-hover:opacity-60 transition-opacity"
              style={{
                left: mouseX,
                top: mouseY,
                transform: 'translate(-50%, -50%)',
              }}
            />
            
            <div className="relative bg-white/5 backdrop-blur-3xl backdrop-saturate-[1.8] border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                <Command className="w-5 h-5 text-muted-foreground" />
              </div>
              <input 
                type="text"
                placeholder="Describe your vision..."
                className="bg-transparent border-0 focus:ring-0 text-lg w-full placeholder:text-muted-foreground/50 text-white"
                value={promptValue}
                onChange={(e) => setPromptValue(e.target.value)}
              />
              <Button size="icon" className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/80 transition-transform active:scale-90">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>

        {/* CHAPTER 2: ENGINE REVEAL OVERLAY */}
        <motion.div 
          style={{ opacity: chapter2Opacity, scale: chapter2Scale }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="text-center space-y-4">
             <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">AI Neural Forge</h2>
             <p className="text-muted-foreground uppercase tracking-[0.5em] text-xs">Mapping conceptual geometry...</p>
          </div>
        </motion.div>

        {/* CHAPTER 3: STORYTELLING REVEAL */}
        <motion.div 
          style={{ y: chapter3Y, opacity: chapter3Opacity }}
          className="absolute z-50 text-center max-w-4xl px-6"
        >
          <h2 className="text-6xl md:text-[8rem] font-black tracking-tighter uppercase leading-none">
            UNLEASH <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">CREATIVITY.</span>
          </h2>
          <p className="mt-8 text-xl text-muted-foreground font-medium uppercase tracking-[0.3em]">
            The barrier between imagination and reality is gone.
          </p>
        </motion.div>
      </div>

      {/* DETAILED FEATURES (Story Blocks) */}
      <section className="relative z-[60] bg-[#020202] py-60 px-8">
        <div className="max-w-7xl mx-auto space-y-60">
          
          {/* Block 1 */}
          <div className="grid md:grid-cols-2 gap-32 items-center">
            <div className="space-y-10">
               <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
                 <Globe className="w-4 h-4" /> Global Deployment
               </div>
               <h3 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-tight">
                 From Prompt <br /> to Edge.
               </h3>
               <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                 Your designs aren't just pictures. They are functional components, ready to be exported as clean React code or deployed instantly to our global edge network.
               </p>
               <Button className="h-14 px-10 rounded-full bg-primary font-bold uppercase tracking-widest group">
                  Explore Engine <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
               </Button>
            </div>
            <div className="relative aspect-square">
               <div className="h-full w-full bg-white/5 border border-white/10 rounded-[4rem] relative overflow-hidden flex items-center justify-center group">
                  <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                  <Cpu className="w-48 h-48 text-primary opacity-20 group-hover:opacity-40 transition-all group-hover:scale-110" />
               </div>
            </div>
          </div>

          {/* Block 2 */}
          <div className="grid md:grid-cols-2 gap-32 items-center">
             <div className="relative aspect-square order-2 md:order-1">
               <div className="h-full w-full bg-white/5 border border-white/10 rounded-[4rem] relative overflow-hidden flex items-center justify-center group">
                  <div className="absolute inset-0 bg-secondary/5 group-hover:bg-secondary/10 transition-colors" />
                  <Layers className="w-48 h-48 text-secondary opacity-20 group-hover:opacity-40 transition-all group-hover:scale-110" />
               </div>
            </div>
            <div className="space-y-10 order-1 md:order-2">
               <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary text-xs font-bold uppercase tracking-widest">
                 <MousePointer2 className="w-4 h-4" /> Multi-modal Precision
               </div>
               <h3 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-tight">
                 Machine Speed, <br /> Human Soul.
               </h3>
               <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                 The Forge doesn't just guess. It collaborates. Use natural language for the structure, then use our high-fidelity inspector for pixel-perfect manual refinement.
               </p>
               <Button variant="outline" className="h-14 px-10 rounded-full border-secondary/20 text-secondary font-bold uppercase tracking-widest hover:bg-secondary/5">
                 The Design Ethos
               </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-80 text-center px-6 relative overflow-hidden bg-black">
        <div className="relative z-10 space-y-16">
           <h2 className="text-8xl md:text-[14rem] font-black tracking-tighter uppercase leading-[0.8]">
             START <br /> <span className="text-primary">FORGING.</span>
           </h2>
           <Button asChild size="lg" className="h-24 px-16 text-2xl font-black bg-primary hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/30 group">
             <Link href="/editor">
               Enter The Studio
               <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-3 transition-transform" />
             </Link>
           </Button>
        </div>
      </section>

      <footer className="py-24 border-t border-white/5 bg-black px-12 text-center relative z-[70]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <Zap className="text-primary w-5 h-5 fill-primary" />
            </div>
            <span className="font-black text-sm uppercase tracking-widest">Forge AI Studio</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">© 2024 Forge AI. Built for the era of automation.</p>
        </div>
      </footer>
    </div>
  );
}
