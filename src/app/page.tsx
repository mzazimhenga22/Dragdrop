
"use client";

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, Zap, Box, Cpu, Layers, Globe, MousePointer2, Command, MessageSquare, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const [promptValue, setPromptValue] = useState('');

  // Cinematic transforms
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  
  // Hero Section Transforms
  const heroScale = useTransform(smoothProgress, [0, 0.2], [1, 0.7]);
  const heroRotateX = useTransform(smoothProgress, [0, 0.2], [0, 30]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.2], [0, -100]);
  
  // Canvas Scene Transforms (The "Engine" Reveal)
  const canvasScale = useTransform(smoothProgress, [0.1, 0.4], [0.6, 1.1]);
  const canvasRotateX = useTransform(smoothProgress, [0.1, 0.4], [40, 0]);
  const canvasOpacity = useTransform(smoothProgress, [0.1, 0.2, 0.7, 0.85], [0, 1, 1, 0]);
  const canvasZ = useTransform(smoothProgress, [0.1, 0.4], [-500, 0]);

  // Storytelling Feature Reveals
  const featureTitleY = useTransform(smoothProgress, [0.35, 0.55], [100, 0]);
  const featureTitleOpacity = useTransform(smoothProgress, [0.35, 0.45, 0.6, 0.7], [0, 1, 1, 0]);

  return (
    <div ref={containerRef} className="relative bg-background text-foreground h-[600vh]">
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/20 backdrop-blur-2xl border-b border-white/5">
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

      {/* Cinematic Viewport */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden perspective-1000 bg-mesh">
        
        {/* CHAPTER 1: THE VISION & INPUT */}
        <motion.div 
          style={{ scale: heroScale, rotateX: heroRotateX, opacity: heroOpacity, y: heroY }}
          className="absolute z-40 text-center space-y-10 px-6 w-full max-w-5xl"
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

          {/* GLASSY MESSAGE INPUT */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="relative max-w-2xl mx-auto group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
            <div className="relative bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                <Command className="w-5 h-5 text-muted-foreground" />
              </div>
              <input 
                type="text"
                placeholder="Describe your vision... e.g. A futuristic dashboard for a crypto mining farm"
                className="bg-transparent border-0 focus:ring-0 text-lg w-full placeholder:text-muted-foreground/50 text-white"
                value={promptValue}
                onChange={(e) => setPromptValue(e.target.value)}
              />
              <Button size="icon" className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/80 transition-transform active:scale-90">
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-6 opacity-40">
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <MessageSquare className="w-3 h-3" /> Conversational
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Cpu className="w-3 h-3" /> Neural Engine
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Layers className="w-3 h-3" /> Multimodal
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* CHAPTER 2: THE ENGINE REALITY */}
        <motion.div 
          style={{ scale: canvasScale, rotateX: canvasRotateX, opacity: canvasOpacity, z: canvasZ }}
          className="relative w-full max-w-7xl aspect-video preserve-3d"
        >
          <div className="absolute inset-0 bg-card/40 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-[0_0_200px_rgba(0,0,0,0.9)] overflow-hidden">
            <div className="h-14 border-b border-white/5 bg-white/5 flex items-center px-8 justify-between">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                <div className="w-3 h-3 rounded-full bg-green-500/20" />
              </div>
              <div className="text-[10px] font-black tracking-[0.5em] uppercase opacity-20">FORGE-ENGINE-v3.0</div>
              <div className="w-20" />
            </div>
            
            <div className="p-16 h-full bg-[#080709] canvas-grid relative overflow-hidden">
              {/* Dynamic Engine Visuals */}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-[800px] h-[800px] bg-primary/10 blur-[150px] rounded-full animate-pulse" />
                 <motion.div 
                   animate={{ rotate: 360 }}
                   transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                   className="relative"
                 >
                   <Box className="w-64 h-64 text-primary/10" />
                   <div className="absolute inset-0 flex items-center justify-center">
                      <Cpu className="w-20 h-20 text-primary opacity-50" />
                   </div>
                 </motion.div>
              </div>

              {/* Floating Interface Nodes */}
              <div className="grid grid-cols-3 gap-8 relative z-10 h-full">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between"
                  >
                    <div className="h-2 w-1/2 bg-white/20 rounded-full mb-10" />
                    <div className="space-y-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/20" />
                      <div className="h-3 w-full bg-white/10 rounded-full" />
                      <div className="h-3 w-2/3 bg-white/5 rounded-full" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* CHAPTER 3: FEATURE REVEAL TEXT */}
        <motion.div 
          style={{ y: featureTitleY, opacity: featureTitleOpacity }}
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

      {/* STORYTELLING BLOCKS */}
      <section className="relative z-[60] bg-[#020202] py-60 px-8">
        <div className="max-w-7xl mx-auto space-y-60">
          
          {/* Feature 1 */}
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
               <div className="flex gap-4">
                 <Button className="h-14 px-10 rounded-full bg-primary font-bold uppercase tracking-widest group">
                    Explore Engine <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
                 </Button>
               </div>
            </div>
            <div className="relative aspect-square">
               <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent blur-3xl opacity-20" />
               <div className="h-full w-full bg-white/5 border border-white/10 rounded-[4rem] relative overflow-hidden group">
                  <div className="absolute inset-0 canvas-grid opacity-30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <Cpu className="w-48 h-48 text-primary opacity-10 group-hover:scale-110 transition-transform duration-1000" />
                  </div>
               </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="grid md:grid-cols-2 gap-32 items-center">
             <div className="relative aspect-square order-2 md:order-1">
               <div className="absolute inset-0 bg-gradient-to-tr from-secondary/30 to-transparent blur-3xl opacity-20" />
               <div className="h-full w-full bg-white/5 border border-white/10 rounded-[4rem] relative overflow-hidden group">
                  <div className="absolute inset-0 canvas-grid opacity-30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <Layers className="w-48 h-48 text-secondary opacity-10 group-hover:rotate-12 transition-transform duration-1000" />
                  </div>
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

          {/* Feature 3 (Grid) */}
          <div className="pt-20">
            <div className="text-center mb-32 space-y-6">
              <h4 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">Engine Capabilities</h4>
              <p className="text-muted-foreground uppercase tracking-[0.4em] text-sm">Forged with precision</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'Vector AI', desc: 'Generate precise SVG icons and illustrations on the fly.', icon: <Sparkles /> },
                { title: 'Responsive Flow', desc: 'Auto-adapts layouts for every screen size imaginable.', icon: <Globe /> },
                { title: 'Code Synthesis', desc: 'Clean, formatted, and optimized Tailwind + React output.', icon: <Layers /> },
              ].map((f, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-[2.5rem] p-12 space-y-8 hover:bg-white/10 transition-colors group">
                   <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                     {f.icon}
                   </div>
                   <div className="space-y-4">
                     <h5 className="text-3xl font-black uppercase tracking-tight">{f.title}</h5>
                     <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
                   </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-80 text-center px-6 relative overflow-hidden bg-black">
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="relative z-10 space-y-16">
           <h2 className="text-8xl md:text-[14rem] font-black tracking-tighter uppercase leading-[0.8]">
             START <br /> <span className="text-primary">FORGING.</span>
           </h2>
           <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
              <Button asChild size="lg" className="h-24 px-16 text-2xl font-black bg-primary hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/30 group">
                <Link href="/editor">
                  Enter The Studio
                  <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-3 transition-transform" />
                </Link>
              </Button>
           </div>
           <p className="text-muted-foreground uppercase tracking-[0.5em] text-xs font-bold opacity-50 italic">Experience the speed of light.</p>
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
          <div className="flex gap-12 text-[10px] font-bold uppercase tracking-[0.5em] text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
            <Link href="#" className="hover:text-primary transition-colors">Instagram</Link>
            <Link href="#" className="hover:text-primary transition-colors">LinkedIn</Link>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">© 2024 Forge AI. Built for the era of automation.</p>
        </div>
      </footer>
    </div>
  );
}
