
"use client";

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  ArrowRight, 
  Zap, 
  Box, 
  Cpu, 
  Layers, 
  Globe, 
  MousePointer2, 
  Command, 
  MessageSquare, 
  Send,
  Check,
  Shield,
  Clock,
  Code2,
  Infinity,
  Database
} from 'lucide-react';
import dynamic from 'next/dynamic';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from '@/lib/utils';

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
    <div ref={containerRef} className="relative bg-[#020202] text-foreground h-[800vh]">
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
             <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">AI Neural Forge</h2>
             <p className="text-muted-foreground uppercase tracking-[0.5em] text-xs">Mapping conceptual geometry...</p>
          </div>
        </motion.div>

        {/* CHAPTER 3: STORYTELLING REVEAL */}
        <motion.div 
          style={{ y: chapter3Y, opacity: chapter3Opacity }}
          className="absolute z-50 text-center max-w-4xl px-6"
        >
          <h2 className="text-6xl md:text-[8rem] font-black tracking-tighter uppercase leading-none text-white">
            UNLEASH <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">CREATIVITY.</span>
          </h2>
          <p className="mt-8 text-xl text-muted-foreground font-medium uppercase tracking-[0.3em]">
            The barrier between imagination and reality is gone.
          </p>
        </motion.div>
      </div>

      {/* MARQUEE SECTION */}
      <section className="relative z-[60] py-20 bg-black overflow-hidden border-y border-white/5">
        <div className="flex whitespace-nowrap animate-marquee gap-20 items-center">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex items-center gap-4 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default">
              <Globe className="w-8 h-8" />
              <span className="text-2xl font-black tracking-tighter uppercase">Partner_{i}</span>
            </div>
          ))}
          {/* Duplicate for infinite effect */}
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={`dup-${i}`} className="flex items-center gap-4 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default">
              <Globe className="w-8 h-8" />
              <span className="text-2xl font-black tracking-tighter uppercase">Partner_{i}</span>
            </div>
          ))}
        </div>
      </section>

      {/* BENTO GRID FEATURES */}
      <section className="relative z-[60] bg-[#020202] py-40 px-8">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-4">
             <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">Forge Capabilities</h2>
             <p className="text-muted-foreground text-sm uppercase tracking-[0.4em]">Engineered for precision</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 h-full md:h-[800px]">
            {/* Main Feature */}
            <div className="md:col-span-2 md:row-span-2 bg-white/5 border border-white/10 rounded-[2rem] p-12 flex flex-col justify-between group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="space-y-6 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Cpu className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-4xl font-black uppercase tracking-tighter">Hyper-Core Engine</h3>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                  Our proprietary neural architecture processes natural language at sub-millisecond speeds, generating optimized React components instantly.
                </p>
              </div>
              <div className="relative h-60 w-full bg-black/40 rounded-3xl border border-white/5 overflow-hidden p-6">
                 {/* Visual simulation of code */}
                 <div className="font-mono text-[10px] text-primary/50 space-y-2">
                    <div className="animate-pulse">export function ForgeComponent() {'{'}</div>
                    <div className="pl-4">return (</div>
                    <div className="pl-8 text-white">&lt;div className="animate-float"&gt;</div>
                    <div className="pl-12 text-secondary">Vision Transmuted</div>
                    <div className="pl-8">&lt;/div&gt;</div>
                    <div className="pl-4">)</div>
                    <div>{'}'}</div>
                 </div>
              </div>
            </div>

            {/* Sub Feature 1 */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 flex flex-col justify-center items-center text-center group">
               <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                 <Infinity className="w-6 h-6 text-secondary" />
               </div>
               <h4 className="text-xl font-bold uppercase tracking-tight">Infinite Scaling</h4>
               <p className="text-sm text-muted-foreground">From a single page to a complex ecosystem, Forge handles the scale.</p>
            </div>

            {/* Sub Feature 2 */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-4 flex flex-col justify-center items-center text-center group">
               <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                 <Shield className="w-6 h-6 text-green-500" />
               </div>
               <h4 className="text-xl font-bold uppercase tracking-tight">Encrypted Origin</h4>
               <p className="text-sm text-muted-foreground">Your prompts and generations are protected by enterprise-grade security.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="relative z-[60] bg-black py-40 px-8">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center space-y-6">
            <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter">Forge Tiers</h2>
            <p className="text-muted-foreground text-sm uppercase tracking-[0.5em]">Choose your creative power</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Spark', price: '$0', features: ['3 Daily Forges', 'Public Showcase', 'Standard Export'], color: 'border-white/5' },
              { name: 'Ignition', price: '$49', features: ['Unlimited Forges', 'Private Projects', 'High-Res Export', 'Priority AI Queue'], color: 'border-primary/30 bg-primary/5', active: true },
              { name: 'Supernova', price: '$199', features: ['Team Collaboration', 'Custom AI Training', 'White-label Export', 'Dedicated Engine'], color: 'border-white/5' }
            ].map((tier) => (
              <div 
                key={tier.name}
                className={cn(
                  "p-12 rounded-[3rem] border flex flex-col gap-8 transition-all hover:scale-[1.02]",
                  tier.color
                )}
              >
                <div className="space-y-2">
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest">{tier.name}</h4>
                  <div className="text-5xl font-black tracking-tighter">{tier.price}<span className="text-lg opacity-40">/mo</span></div>
                </div>
                <div className="space-y-4 flex-1">
                  {tier.features.map(f => (
                    <div key={f} className="flex items-center gap-3 text-sm opacity-70">
                      <Check className="w-4 h-4 text-primary" /> {f}
                    </div>
                  ))}
                </div>
                <Button className={cn("h-14 rounded-full font-bold uppercase tracking-widest", tier.active ? "bg-primary" : "bg-white/5 hover:bg-white/10")}>
                  Select Plan
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="relative z-[60] bg-[#020202] py-40 px-8">
        <div className="max-w-3xl mx-auto space-y-12">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-center">Common Inquiries</h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-white/5 py-4">
              <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-primary">Is the code production-ready?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                Yes. Forge AI generates clean, optimized React code using Tailwind CSS. It follows modern best practices for accessibility and performance.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="border-white/5 py-4">
              <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-primary">Can I import my own designs?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                Currently, the engine is optimized for text-to-UI. However, you can describe your existing designs or upload screenshots for the AI to analyze and recreate.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="border-white/5 py-4">
              <AccordionTrigger className="text-lg font-bold uppercase tracking-tight hover:no-underline hover:text-primary">How fast is the AI?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                Initial layouts are generated in 3-5 seconds. Real-time adjustments made in the Studio are nearly instantaneous.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-80 text-center px-6 relative overflow-hidden bg-black z-[70]">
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
        {/* Background Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl aspect-square bg-primary/20 blur-[200px] pointer-events-none rounded-full" />
      </section>

      <footer className="py-24 border-t border-white/5 bg-black px-12 text-center relative z-[70]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <Zap className="text-primary w-5 h-5 fill-primary" />
            </div>
            <span className="font-black text-sm uppercase tracking-widest">Forge AI Studio</span>
          </div>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Link href="#" className="hover:text-primary">Terms</Link>
            <Link href="#" className="hover:text-primary">Privacy</Link>
            <Link href="#" className="hover:text-primary">Status</Link>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-20">© 2024 Forge AI. Built for the era of automation.</p>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </div>
  );
}
