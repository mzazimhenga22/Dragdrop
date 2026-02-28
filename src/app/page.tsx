
"use client";

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate, AnimatePresence } from 'framer-motion';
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
  Send,
  Code2,
  Database,
  Smartphone,
  Terminal,
  Activity,
  Github,
  Cloud,
  CpuIcon,
  HardDrive,
  Network,
  Lock,
  Workflow,
  ChevronRight,
  Layout,
  Braces,
  Binary,
  Cpu as CpuNode,
  Code,
  FileCode,
  CheckCircle2,
  Palette,
  MousePointer,
  Wand2,
  TerminalSquare,
  Microchip,
  Waves,
  Eye,
  Fingerprint,
  Radio,
  Twitter
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { EditorMockup } from '@/components/landing/editor-mockup';
import { DualDeviceShowcase } from '@/components/landing/dual-device-showcase';
import { PricingSection } from '@/components/landing/pricing-section';

// Dynamically import Three.js scenes
const Forge3DScene = dynamic(() => import('@/components/forge-3d-scene'), { 
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-black" />
});

const DesignShowcase3D = dynamic(() => import('@/components/design-showcase-3d'), { 
  ssr: false,
  loading: () => <div className="w-full max-w-6xl mx-auto h-[700px] md:h-[650px] bg-black rounded-[4rem] animate-pulse" />
});

const CloudNeuralScene = dynamic(() => import('@/components/cloud-neural-scene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-black" />
});

const TextReveal = ({ text, className, variant = "slide-up" }: { text: string, className?: string, variant?: "slide-up" | "blur" | "scale" | "drift" }) => {
  const words = text.split(" ");
  
  const getVariant = (i: number) => {
    const variants = {
      "slide-up": {
        initial: { y: "100%", opacity: 0 },
        animate: { y: 0, opacity: 1 },
        transition: { duration: 0.8, delay: i * 0.05, ease: [0.215, 0.61, 0.355, 1] }
      },
      "blur": {
        initial: { filter: "blur(10px)", opacity: 0, scale: 0.9 },
        animate: { filter: "blur(0px)", opacity: 1, scale: 1 },
        transition: { duration: 1, delay: i * 0.1, ease: "easeOut" }
      },
      "scale": {
        initial: { scale: 0, opacity: 0, rotate: -5 },
        animate: { scale: 1, opacity: 1, rotate: 0 },
        transition: { type: "spring", stiffness: 100, damping: 15, delay: i * 0.08 }
      },
      "drift": {
        initial: { x: i % 2 === 0 ? -20 : 20, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        transition: { duration: 0.8, delay: i * 0.05, ease: "circOut" }
      }
    };
    return variants[variant];
  };

  return (
    <span className={cn("inline-block", className)}>
      {words.map((word, i) => {
        const selected = getVariant(i);
        return (
          <span key={i} className="inline-block overflow-hidden mr-[0.2em] py-[0.1em] -my-[0.1em]">
            <motion.span
              initial={selected.initial}
              whileInView={selected.animate}
              transition={selected.transition}
              viewport={{ once: true }}
              className="inline-block"
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

const FloatingElement = ({ children, delay = 0, duration = 5, yOffset = 20, xOffset = 10 }: { children: React.ReactNode, delay?: number, duration?: number, yOffset?: number, xOffset?: number }) => (
  <motion.div
    animate={{ 
      y: [0, -yOffset, 0],
      x: [0, xOffset, 0],
      rotate: [0, 5, -5, 0]
    }}
    transition={{ 
      duration, 
      repeat: Infinity, 
      delay, 
      ease: "easeInOut" 
    }}
  >
    {children}
  </motion.div>
);

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const workflowRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const horizontalRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const { scrollYProgress: horizontalProgress } = useScroll({
    target: horizontalRef,
    offset: ["start start", "end end"]
  });

  const { scrollYProgress: marqueeProgress } = useScroll({
    target: marqueeRef,
    offset: ["start end", "end start"]
  });

  const { scrollYProgress: workflowProgress } = useScroll({
    target: workflowRef,
    offset: ["start end", "end start"]
  });

  const { scrollYProgress: editorProgress } = useScroll({
    target: editorRef,
    offset: ["start end", "end start"]
  });

  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ["start end", "end start"]
  });

  const { scrollYProgress: cloudProgress } = useScroll({
    target: cloudRef,
    offset: ["start end", "end start"]
  });

  const [promptValue, setPromptValue] = useState('');
  const [mounted, setMounted] = useState(false);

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

  const backgroundGlow = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, hsla(var(--primary) / 0.15), transparent 80%)`;

  // Storytelling Springs
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const marqueeSmooth = useSpring(marqueeProgress, { stiffness: 100, damping: 30 });
  const workflowSmooth = useSpring(workflowProgress, { stiffness: 100, damping: 30 });
  const editorSmooth = useSpring(editorProgress, { stiffness: 100, damping: 30 });
  const stackSmooth = useSpring(stackProgress, { stiffness: 100, damping: 30 });
  const cloudSmooth = useSpring(cloudProgress, { stiffness: 100, damping: 30 });
  
  // HERO CHOREOGRAPHY
  const heroScale = useTransform(smoothProgress, [0, 0.2], [1, 0.8]);
  const heroRotateX = useTransform(smoothProgress, [0, 0.2], [0, 20]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.2], [0, -50]);
  
  const deviceShowcaseOpacity = useTransform(smoothProgress, [0.15, 0.3, 0.5, 0.6], [0, 1, 1, 0]);
  const deviceShowcaseScale = useTransform(smoothProgress, [0.15, 0.3], [0.8, 1]);

  // MARQUEE RIBBON CHOREOGRAPHY
  const marqueeScale = useTransform(marqueeSmooth, [0, 0.3], [0.8, 1]);
  const marqueeRotateX = useTransform(marqueeSmooth, [0, 0.3], [15, 0]);
  const marqueeOpacity = useTransform(marqueeSmooth, [0, 0.2], [0, 1]);

  // WORKFLOW ASSEMBLY
  const codeScale = useTransform(workflowSmooth, [0.1, 0.4], [0.8, 1]);
  const codeOpacity = useTransform(workflowSmooth, [0.1, 0.2], [0, 1]);
  const codeRotate = useTransform(workflowSmooth, [0.1, 0.4], [5, 0]);

  // EDITOR RISE
  const editorGlowOpacity = useTransform(editorSmooth, [0.1, 0.4, 0.8], [0, 0.6, 0]);

  // HORIZONTAL SCROLL GALLERY
  const xTranslate = useTransform(horizontalProgress, [0, 1], ["0%", "-66%"]);

  // STACK (NATIVE BRIDGE) CONVERGENCE
  const bridgeProgress = useTransform(stackSmooth, [0.1, 0.5], [0, 1]);
  const bridgeOpacity = useTransform(stackSmooth, [0.1, 0.3], [0, 1]);
  const bridgeScale = useSpring(useTransform(stackSmooth, [0.3, 0.4, 0.5], [0.8, 1.2, 1]), { stiffness: 200, damping: 20 });
  
  const bridgeTitleLeftX = useTransform(stackSmooth, [0.05, 0.3], [-1500, 0]);
  const bridgeTitleRightX = useTransform(stackSmooth, [0.05, 0.3], [1500, 0]);
  const bridgeSubtitleY = useTransform(stackSmooth, [0.3, 0.5], [100, 0]);
  const bridgeSubtitleOpacity = useTransform(stackSmooth, [0.3, 0.45], [0, 1]);

  const bridgeFlowOpacity = useTransform(stackSmooth, [0.4, 0.6], [0, 1]);

  // FORGE SCAN LINE
  const scanLineY = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  // Floating elements parallax
  const floatY1 = useTransform(smoothProgress, [0, 1], [0, -500]);
  const floatY2 = useTransform(smoothProgress, [0, 1], [0, -800]);
  const floatY3 = useTransform(smoothProgress, [0, 1], [0, -300]);

  // Editor section background shards
  const editorShardY1 = useTransform(editorSmooth, [0, 1], [100, -100]);
  const editorShardY2 = useTransform(editorSmooth, [0, 1], [-100, 100]);

  if (!mounted) return <div className="bg-black min-h-screen" />;

  const stackItems = [
    { name: 'Expo', icon: <Smartphone /> },
    { name: 'Firebase', icon: <Database /> },
    { name: 'React Native', icon: <Code2 /> },
    { name: 'Kotlin', icon: <Terminal /> },
    { name: 'Swift', icon: <Zap /> },
    { name: 'Gemini', icon: <Sparkles /> },
    { name: 'Github', icon: <Github /> },
    { name: 'Cloud', icon: <Cloud /> },
  ];

  return (
    <div ref={containerRef} className={cn("relative bg-[#020202] text-foreground selection:bg-primary/30 overflow-x-hidden font-sans", "min-h-[600vh] lg:min-h-[1600vh]")}>
      <div className="fixed inset-0 z-[1] pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
      
      {/* FORGE SCAN LINE */}
      <motion.div 
        style={{ top: scanLineY }}
        className="fixed left-0 right-0 h-px bg-primary/30 shadow-[0_0_20px_rgba(213,74,247,0.5)] z-[90] pointer-events-none"
      />

      {/* MOUSE GLOW BACKGROUND */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div 
          className="absolute w-[800px] h-[800px] rounded-full bg-primary/10 blur-[150px]"
          animate={{
            x: mouseX.get() - 400,
            y: mouseY.get() - 400,
          }}
          transition={{ type: "spring", stiffness: 50, damping: 30 }}
        />
      </div>

      {/* SEAMLESS NAVIGATION */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/5 backdrop-blur-3xl border-b border-white/5">
        <div className="flex items-center gap-3 group cursor-pointer">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 90 }}
            className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20"
          >
            <Zap className="text-white w-6 h-6 fill-white" />
          </motion.div>
          <span className="text-xl font-black tracking-tighter uppercase text-white group-hover:text-primary transition-colors">Forge Studio</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
          <Link href="#workflow" className="hover:text-primary transition-colors">Workflow</Link>
          <Link href="#gallery" className="hover:text-primary transition-colors">Infinite Canvas</Link>
          <Link href="#stack" className="hover:text-primary transition-colors">Native Stack</Link>
          <Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 rounded-full shadow-2xl shadow-primary/20 h-11 group overflow-hidden">
            <Link href="/editor" className="flex items-center relative z-10">
              Open Studio 
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="ml-2 w-4 h-4" />
              </motion.div>
            </Link>
          </Button>
        </div>
      </nav>

      {/* HERO STORY CHAPTER */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden bg-black">
        <Forge3DScene scrollProgress={smoothProgress} />

        <motion.div 
          style={{ scale: heroScale, rotateX: heroRotateX, opacity: heroOpacity, y: heroY }}
          className="relative z-40 text-center space-y-10 px-6 w-full max-w-5xl"
        >
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.4em] backdrop-blur-md"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              The World's First AI Native Expo IDE
            </motion.div>
            <h1 className="text-7xl md:text-[11rem] font-black tracking-tighter leading-[0.75] uppercase text-white">
              <TextReveal text="DRAG. DROP." variant="scale" className="block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient-x">
                <TextReveal text="CODE AI." variant="scale" />
              </span>
            </h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed"
            >
              Synthesize production-ready React Native apps with visual drag-and-drop and the reasoning power of Gemini.
            </motion.p>
          </div>

          <div className="relative max-w-2xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 1.2, type: "spring" }}
              className="relative group mt-12"
              onMouseMove={handleMouseMove}
              ref={promptRef}
            >
              <motion.div 
                className="absolute -inset-1 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 blur-xl rounded-3xl"
              />
              
              <div className="relative bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl overflow-hidden group-focus-within:border-primary/50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Command className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <input 
                  type="text"
                  placeholder="Describe your mobile vision..."
                  className="bg-transparent border-0 focus:ring-0 text-lg w-full placeholder:text-muted-foreground/50 text-white font-medium"
                  value={promptValue}
                  onChange={(e) => setPromptValue(e.target.value)}
                />
                <Button asChild size="icon" className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/80 transition-all active:scale-90 hover:shadow-[0_0_20px_rgba(213,74,247,0.5)]">
                  <Link href="/editor"><Send className="w-4 h-4 text-white" /></Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Floating UI Elements Parallax */}
        <div className="absolute inset-0 pointer-events-none z-20">
           <motion.div 
             style={{ y: floatY1, opacity: heroOpacity }}
             className="absolute top-[20%] left-[10%]"
           >
             <FloatingElement delay={0} duration={6}>
                <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400"><Code2 className="w-4 h-4" /></div>
                   <div className="text-[10px] font-black uppercase text-white tracking-widest">TSX Generation</div>
                </div>
             </FloatingElement>
           </motion.div>

           <motion.div 
             style={{ y: floatY2, opacity: heroOpacity }}
             className="absolute top-[60%] right-[15%]"
           >
             <FloatingElement delay={1} duration={7} yOffset={30}>
                <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400"><Layers className="w-4 h-4" /></div>
                   <div className="text-[10px] font-black uppercase text-white tracking-widest">Widget Tree</div>
                </div>
             </FloatingElement>
           </motion.div>

           <motion.div 
             style={{ y: floatY3, opacity: heroOpacity }}
             className="absolute bottom-[20%] left-[20%]"
           >
             <FloatingElement delay={2} duration={8} xOffset={20}>
                <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400"><Zap className="w-4 h-4" /></div>
                   <div className="text-[10px] font-black uppercase text-white tracking-widest">Instant Preview</div>
                </div>
             </FloatingElement>
           </motion.div>
        </div>

        {/* DUAL DEVICE SHOWCASE LAYER */}
        <motion.div 
          style={{ opacity: deviceShowcaseOpacity, scale: deviceShowcaseScale }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="w-full h-full flex flex-col items-center justify-center px-8">
            <div className="text-center space-y-4 mb-20">
               <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tighter text-white">One Prompt. <br /><span className="text-primary">Two Worlds.</span></h2>
               <p className="text-muted-foreground uppercase tracking-[0.5em] text-[10px] font-black">Synthesize Cross-Platform Native Excellence</p>
            </div>
            <DualDeviceShowcase progress={smoothProgress} />
          </div>
        </motion.div>
      </div>

      {/* MARQUEE RIBBON CHAPTER */}
      <section ref={marqueeRef} className="relative z-[60] py-24 bg-black overflow-hidden perspective-1000">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black to-transparent z-10" />
        <motion.div 
          style={{ scale: marqueeScale, rotateX: marqueeRotateX, opacity: marqueeOpacity }}
          className="relative flex flex-col gap-12"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
          <div className="flex whitespace-nowrap animate-marquee gap-20 items-center py-4">
            {[...stackItems, ...stackItems].map((item, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: (i % stackItems.length) * 0.05 }}
                viewport={{ once: true }}
                className="flex items-center gap-5 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default group"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:text-primary group-hover:border-primary/40 group-hover:bg-primary/5 transition-all shadow-xl">
                  <div className="w-6 h-6">{item.icon}</div>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-black tracking-tighter uppercase text-white group-hover:text-primary transition-colors">{item.name}</span>
                  <span className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em]">Ready for synthesis</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent z-10" />
      </section>

      {/* WORKFLOW STORY CHAPTER */}
      <section id="workflow" ref={workflowRef} className="relative z-[60] py-40 bg-black px-8 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(213,74,247,0.05),transparent_70%)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]"
                >
                  <Workflow className="w-4 h-4" /> The Forge Workflow
                </motion.div>
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  className="text-5xl md:text-8xl font-black uppercase tracking-tighter text-white leading-[0.9]"
                >
                  <TextReveal text="From Prompt to" variant="slide-up" className="block" />
                  <span className="text-primary"><TextReveal text="Production." variant="slide-up" /></span>
                </motion.h2>
              </div>
              
              <div className="space-y-12 relative">
                <div className="absolute left-4 top-10 bottom-10 w-px bg-gradient-to-b from-primary via-secondary to-transparent opacity-20 hidden md:block" />

                {[
                  { step: '01', title: 'Define Architecture', desc: 'Describe your vision. Gemini architects a full SDK 55 file structure, including navigation, screens, and types.', icon: <Layout className="text-blue-400" /> },
                  { step: '02', title: 'Forge Visually', desc: 'Drag native components onto the device canvas. Forge Studio intelligently bridges the TypeScript logic.', icon: <MousePointer2 className="text-purple-400" /> },
                  { step: '03', title: 'Native Bridging', desc: 'Add Kotlin or Swift modules for complex device-level logic. Our IDE understands native Expo modules.', icon: <CpuIcon className="text-orange-400" /> },
                  { step: '04', title: 'Cloud Sync', desc: 'Connect Firebase or Google Cloud services with one click. Dependencies and configs are handled automatically.', icon: <Cloud className="text-emerald-400" /> },
                ].map((item, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15, duration: 0.6 }}
                    viewport={{ once: true, margin: "-100px" }}
                    key={i} 
                    className="flex gap-8 group relative"
                  >
                    <div className="relative">
                      <div className="text-4xl font-black text-white/10 group-hover:text-primary transition-all duration-500 z-10 relative bg-black pr-2">
                        {item.step}
                      </div>
                      <div className="absolute -inset-2 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 group-hover:border-primary/40 transition-all">
                          {item.icon}
                        </div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter text-white group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed max-w-md group-hover:text-white/60 transition-colors">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div 
              style={{ scale: codeScale, opacity: codeOpacity, rotateY: codeRotate }}
              className="relative perspective-1000"
            >
              <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full animate-pulse" />
              
              <div className="relative aspect-square rounded-[3.5rem] border border-white/10 bg-[#050505]/80 backdrop-blur-xl overflow-hidden p-1 shadow-[0_0_50px_rgba(213,74,247,0.2)]">
                <div className="h-full w-full rounded-[3.2rem] bg-black/40 overflow-hidden flex flex-col">
                  
                  <div className="h-10 border-b border-white/5 flex items-center px-6 gap-2 bg-white/[0.02]">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
                    </div>
                    <div className="ml-auto text-[8px] font-black text-primary/40 tracking-widest uppercase">Synthesizing Logic...</div>
                  </div>

                  <div className="flex-1 p-8 space-y-6 relative overflow-hidden">
                    <div className="space-y-3 font-mono text-[11px]">
                      <motion.div 
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ staggerChildren: 0.1, delayChildren: 0.5 }}
                        className="space-y-2"
                      >
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="text-purple-400">export default function HomeScreen() {'{'}</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-4 text-blue-400">const [data, setData] = useState([]);</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-4 text-purple-400">useEffect(() =&gt; {'{'}</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-8 text-emerald-400">fetchData().then(setData);</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-4 text-purple-400">{'}'}, []);</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-4 text-purple-400">return (</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-8 text-white/80">&lt;Layout&gt;</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-12 text-emerald-400">&lt;ActivityFeed data={'{'}data{'}'} /&gt;</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-8 text-white/80">&lt;/Layout&gt;</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="pl-4 text-purple-400">);</motion.div>
                        <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} className="text-purple-400">{'}'}</motion.div>
                      </motion.div>
                    </div>

                    <motion.div 
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                      className="absolute left-0 right-0 h-px bg-primary/40 shadow-[0_0_15px_rgba(213,74,247,0.8)] z-10 pointer-events-none"
                    />

                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-8">
                         <motion.div 
                            animate={{ y: [0, -30, 0], rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 6, repeat: Infinity }}
                            className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary backdrop-blur-md shadow-2xl"
                         >
                            <Zap className="w-10 h-10 fill-primary" />
                         </motion.div>
                         <motion.div 
                            animate={{ y: [0, 30, 0], rotate: [0, -10, 10, 0] }}
                            transition={{ duration: 8, repeat: Infinity, delay: 1 }}
                            className="w-20 h-20 rounded-2xl bg-secondary/10 border border-secondary/30 flex items-center justify-center text-secondary backdrop-blur-md shadow-2xl"
                         >
                            <Code2 className="w-10 h-10 text-white" />
                         </motion.div>
                         <motion.div 
                            animate={{ y: [0, -20, 0], x: [0, 20, 0] }}
                            transition={{ duration: 7, repeat: Infinity, delay: 2 }}
                            className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 backdrop-blur-md shadow-2xl"
                         >
                            <Smartphone className="w-10 h-10 text-white" />
                         </motion.div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INFINITE HORIZONTAL GALLERY CHAPTER */}
      <section id="gallery" ref={horizontalRef} className="relative z-[60] h-[600vh] bg-black">
        <div className="sticky top-0 h-screen overflow-hidden flex items-center">
          <motion.div 
            style={{ x: xTranslate }}
            className="flex gap-16 px-[10vw]"
          >
            <div className="shrink-0 w-[85vw] h-[75vh] rounded-[4rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent border border-white/10 backdrop-blur-3xl p-16 flex flex-col justify-center relative overflow-hidden group shadow-2xl">
               <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 blur-[150px] -mr-40 -mt-40 rounded-full" />
               <div className="relative z-10 space-y-10">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_30px_rgba(213,74,247,0.3)]"><Layout className="w-10 h-10" /></div>
                    <div className="h-px w-24 bg-gradient-to-r from-primary/50 to-transparent" />
                  </div>
                  <h3 className="text-7xl md:text-[9rem] font-black uppercase tracking-tighter text-white leading-[0.75]">
                    <TextReveal text="Infinite" variant="blur" className="block" />
                    <span className="text-primary"><TextReveal text="Canvas." variant="blur" /></span>
                  </h3>
                  <p className="text-2xl text-muted-foreground max-w-2xl font-medium leading-relaxed">Drag elements directly onto the canvas. Forge Studio intelligently generates the underlying React Native layout logic instantly with pixel-perfect precision.</p>
                  <div className="flex gap-6 pt-4">
                     {['Pixel Perfect', 'SDK 55 Ready', 'Real-time Preview'].map((feat, i) => (
                       <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60">{feat}</div>
                     ))}
                  </div>
               </div>
               <div className="absolute bottom-12 right-12 text-[15rem] font-black text-white/[0.02] tracking-tighter uppercase select-none group-hover:text-primary/[0.05] transition-colors duration-1000">Vision</div>
            </div>

            <div className="shrink-0 w-[85vw] h-[75vh] rounded-[4rem] bg-gradient-to-br from-secondary/20 via-secondary/5 to-transparent border border-white/10 backdrop-blur-3xl p-16 flex flex-col justify-center relative overflow-hidden group shadow-2xl">
               <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-secondary/10 blur-[150px] -ml-40 -mb-40 rounded-full" />
               <div className="relative z-10 space-y-10">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/20 border border-secondary/30 flex items-center justify-center text-secondary shadow-[0_0_30px_rgba(85,56,224,0.3)]"><Fingerprint className="w-10 h-10" /></div>
                    <div className="h-px w-24 bg-gradient-to-r from-secondary/50 to-transparent" />
                  </div>
                  <h3 className="text-7xl md:text-[9rem] font-black uppercase tracking-tighter text-white leading-[0.75]">
                    <TextReveal text="Logic" variant="blur" className="block" />
                    <span className="text-secondary"><TextReveal text="Engine." variant="blur" /></span>
                  </h3>
                  <p className="text-2xl text-muted-foreground max-w-2xl font-medium leading-relaxed">Our AI doesn't just write code; it reasons about state management, API integration, and complex navigation architecture for production-grade mobile applications.</p>
                  <div className="grid grid-cols-2 gap-4 max-w-md pt-4">
                     {[
                       { icon: <Database className="w-4 h-4" />, text: 'Global State Forge' },
                       { icon: <Network className="w-4 h-4" />, text: 'API Logic Mapper' },
                       { icon: <Lock className="w-4 h-4" />, text: 'Auth Flow Synth' },
                       { icon: <Radio className="w-4 h-4" />, text: 'Real-time Sync' },
                     ].map((item, i) => (
                       <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                          <div className="text-secondary">{item.icon}</div>
                          <span className="text-[10px] font-black uppercase tracking-tight text-white/80">{item.text}</span>
                       </div>
                     ))}
                  </div>
               </div>
               <div className="absolute bottom-12 right-12 text-[15rem] font-black text-white/[0.02] tracking-tighter uppercase select-none group-hover:text-secondary/[0.05] transition-colors duration-1000">Logic</div>
            </div>

            <div className="shrink-0 w-[85vw] h-[75vh] rounded-[4rem] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border border-white/10 backdrop-blur-3xl p-16 flex flex-col justify-center relative overflow-hidden group shadow-2xl">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-emerald-500/5 blur-[200px] rounded-full" />
               <div className="relative z-10 space-y-10 text-center items-center flex flex-col">
                  <div className="w-24 h-24 rounded-[3rem] bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.3)] mb-4"><Waves className="w-12 h-12" /></div>
                  <h3 className="text-7xl md:text-[9rem] font-black uppercase tracking-tighter text-white leading-[0.75]">
                    <TextReveal text="Native" variant="blur" className="block" />
                    <span className="text-emerald-400"><TextReveal text="Power." variant="blur" /></span>
                  </h3>
                  <p className="text-2xl text-muted-foreground max-w-3xl font-medium leading-relaxed">Every app forged is a high-performance Expo project. We utilize Hermes and the JSI bridge to ensure your vision runs at 120fps natively on iOS and Android.</p>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button asChild size="lg" className="mt-12 bg-emerald-500 hover:bg-emerald-600 rounded-full h-20 px-16 font-black uppercase tracking-[0.2em] text-xl shadow-[0_20px_50px_rgba(16,185,129,0.3)]">
                      <Link href="/editor" className="flex items-center gap-4">Start Building <ArrowRight className="w-8 h-8" /></Link>
                    </Button>
                  </motion.div>
               </div>
               <div className="absolute bottom-12 right-12 text-[15rem] font-black text-white/[0.02] tracking-tighter uppercase select-none group-hover:text-emerald-400/[0.05] transition-colors duration-1000">Native</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* EDITOR STORY CHAPTER (THE REVEAL) */}
      <section ref={editorRef} className="relative z-[60] bg-[#020202] py-40 px-8 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black to-transparent z-10" />
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <svg className="w-full h-full opacity-20">
            <defs>
              <linearGradient id="beamGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
                <stop offset="100%" stopColor="hsl(var(--secondary))" stopOpacity="1" />
              </linearGradient>
            </defs>
            <motion.path 
              d="M 50% 0 L 50% 1000" 
              stroke="url(#beamGradient)" 
              strokeWidth="2" 
              strokeDasharray="10 20" 
              animate={{ strokeDashoffset: [0, -100] }} 
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            />
          </svg>
          
          <motion.div 
            style={{ opacity: editorGlowOpacity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 blur-[120px] animate-pulse"
          />
        </div>

        <div className="max-w-7xl mx-auto space-y-24 flex flex-col items-center relative z-10">
          <div className="text-center space-y-8 max-w-4xl relative">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-3 text-primary font-black uppercase tracking-[0.5em] text-[11px] mb-4 bg-primary/5 px-6 py-2 rounded-full border border-primary/20 backdrop-blur-md"
            >
              <Braces className="w-4 h-4" /> The Forge Interface
            </motion.div>
            
            <h2 className="text-6xl md:text-9xl font-black uppercase tracking-tighter text-white leading-[0.8] drop-shadow-2xl">
              <TextReveal text="The Most" variant="blur" className="block text-white/40" />
              <TextReveal text="Powerful" variant="blur" className="block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-pulse">
                <TextReveal text="Visual IDE." variant="blur" />
              </span>
            </h2>
            
            <div className="flex items-center justify-center gap-8 flex-wrap pt-8">
              {[
                { text: 'Design visually', icon: <Palette className="w-4 h-4" />, color: 'text-blue-400' },
                { text: 'architect logically', icon: <CpuNode className="w-4 h-4" />, color: 'text-purple-400' },
                { text: 'build natively', icon: <Microchip className="w-4 h-4" />, color: 'text-emerald-400' }
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + (i * 0.1), type: "spring" }}
                  className="flex items-center gap-3 group cursor-default"
                >
                  <div className={cn("p-2 rounded-lg bg-white/5 border border-white/10 group-hover:border-primary/50 transition-all duration-500", item.color)}>
                    {item.icon}
                  </div>
                  <span className="text-muted-foreground text-sm uppercase tracking-[0.3em] font-black group-hover:text-white transition-colors duration-500">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Floating Background Shards for this section */}
          <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
             <motion.div 
               style={{ y: editorShardY1, rotate: 15 }}
               className="absolute top-1/4 left-[5%] w-32 h-32 rounded-3xl bg-primary/5 border border-primary/10 backdrop-blur-3xl p-4"
             >
                <div className="w-full h-2 bg-primary/20 rounded-full mb-2" />
                <div className="w-2/3 h-2 bg-primary/10 rounded-full" />
             </motion.div>
             <motion.div 
               style={{ y: editorShardY2, rotate: -15 }}
               className="absolute bottom-1/4 right-[5%] w-40 h-40 rounded-3xl bg-secondary/5 border border-secondary/10 backdrop-blur-3xl p-6"
             >
                <div className="flex gap-2 mb-4">
                   <div className="w-3 h-3 rounded-full bg-secondary/20" />
                   <div className="w-3 h-3 rounded-full bg-secondary/20" />
                </div>
                <div className="w-full h-20 bg-secondary/10 rounded-xl" />
             </motion.div>
          </div>

          <div className="relative group w-full">
            <div className="absolute -inset-10 bg-primary/10 blur-[150px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <EditorMockup progress={editorSmooth} />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent z-10" />
      </section>

      {/* ATOMS STORY CHAPTER */}
      <section className="relative z-[60] bg-[#020202] py-40 px-8">
        <div className="max-w-7xl mx-auto space-y-24">
          <div className="flex flex-col md:flex-row justify-between items-end gap-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-[0.4em] text-[10px] bg-primary/5 px-4 py-1.5 rounded-full border border-primary/20">
                <Box className="w-4 h-4" /> Component Architecture
              </div>
              <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-white leading-none">
                Forge <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Atoms.</span>
              </h2>
              <p className="text-muted-foreground text-sm uppercase tracking-[0.5em] font-medium">Drag high-fidelity native components into your project</p>
            </div>
          </div>
          <DesignShowcase3D />
        </div>
      </section>

      {/* NATIVE BRIDGE STORY CHAPTER (THE CONVERGENCE) */}
      <section id="stack" ref={stackRef} className="relative z-[60] bg-black py-40 px-8 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#020202] to-transparent z-10" />
        
        {/* Animated Neural Circuit Background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full">
            <pattern id="circuit-grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="white" strokeWidth="0.5" strokeOpacity="0.1" />
              <circle cx="0" cy="0" r="1" fill="white" fillOpacity="0.2" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#circuit-grid)" />
            
            {/* Flowing Data Lines */}
            <motion.path 
              d="M 20% 50% Q 50% 10% 80% 50%" 
              stroke="url(#bridgeGradient)" 
              strokeWidth="2" 
              fill="transparent"
              strokeDasharray="20 40"
              animate={{ strokeDashoffset: [0, -200] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path 
              d="M 20% 50% Q 50% 90% 80% 50%" 
              stroke="url(#bridgeGradient)" 
              strokeWidth="2" 
              fill="transparent"
              strokeDasharray="20 40"
              animate={{ strokeDashoffset: [0, 200] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            />
            <defs>
              <linearGradient id="bridgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5538E0" />
                <stop offset="50%" stopColor="#D54AF7" />
                <stop offset="100%" stopColor="#5538E0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="max-w-7xl mx-auto space-y-40 relative z-10">
          <div className="text-center space-y-8 flex flex-col items-center">
            <motion.div 
              style={{ opacity: bridgeOpacity, scale: bridgeScale }}
              className="inline-flex items-center gap-3 text-secondary font-black uppercase tracking-[0.5em] text-[11px] bg-secondary/5 px-6 py-2 rounded-full border border-secondary/20 backdrop-blur-md shadow-[0_0_30px_rgba(85,56,224,0.2)]"
            >
              <Microchip className="w-4 h-4 animate-pulse" /> Native Module Intelligence
            </motion.div>
            
            <motion.h2 className="text-6xl md:text-[10rem] font-black uppercase tracking-tighter text-white leading-[0.8] mb-8">
              <motion.span style={{ x: bridgeTitleLeftX, display: 'inline-block' }} className="opacity-40"><TextReveal text="Bridge the" variant="drift" /></motion.span> <br />
              <motion.span style={{ x: bridgeTitleRightX, display: 'inline-block' }} className="text-transparent bg-clip-text bg-gradient-to-r from-secondary via-primary to-secondary animate-gradient-x">
                <TextReveal text="Native Gap." variant="drift" />
              </motion.span>
            </motion.h2>

            <motion.p 
              style={{ y: bridgeSubtitleY, opacity: bridgeSubtitleOpacity }}
              className="text-muted-foreground uppercase tracking-[0.5em] text-xs font-black max-w-xl mx-auto leading-relaxed"
            >
              Automated JSI Bridging for performance-critical logic.
            </motion.p>
          </div>

          <div className="relative h-[600px] w-full flex items-center justify-center">
             {/* Data Flow Particles (Android to Core) */}
             <div className="absolute left-[20%] top-1/2 w-[30%] h-px hidden lg:block overflow-hidden">
                <motion.div 
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-full bg-gradient-to-r from-transparent via-orange-500 to-transparent"
                />
             </div>

             {/* Data Flow Particles (iOS to Core) */}
             <div className="absolute right-[20%] top-1/2 w-[30%] h-px hidden lg:block overflow-hidden">
                <motion.div 
                  animate={{ x: ['100%', '-100%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-full bg-gradient-to-r from-transparent via-blue-500 to-transparent"
                />
             </div>

             <motion.div 
               style={{ x: bridgeTitleLeftX, opacity: bridgeOpacity }}
               className="absolute left-0 top-1/2 -translate-y-1/2 w-80 p-8 rounded-[3rem] bg-white/[0.02] border border-white/10 backdrop-blur-2xl space-y-6 group shadow-2xl hover:border-orange-500/30 transition-colors duration-500"
             >
                <div className="flex items-center justify-between">
                   <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.2)]"><TerminalSquare className="w-6 h-6" /></div>
                   <div className="px-4 py-1.5 rounded-full bg-orange-500/10 text-orange-500 text-[9px] font-black uppercase tracking-widest border border-orange-500/20">Android JSI</div>
                </div>
                <div className="space-y-3">
                   <h3 className="text-2xl font-black uppercase text-white tracking-tighter">Kotlin Bridge</h3>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div animate={{ width: ['0%', '100%'] }} transition={{ duration: 2, repeat: Infinity }} className="h-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
                   </div>
                   <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-40">Synthesizing Bytecode...</p>
                </div>
             </motion.div>

             <motion.div 
              style={{ scale: bridgeScale }}
              className="z-30 w-64 h-64 rounded-full bg-black border-4 border-secondary/40 flex flex-col items-center justify-center shadow-[0_0_100px_rgba(85,56,224,0.4)] relative group cursor-pointer overflow-hidden"
            >
               <div className="absolute inset-0 bg-secondary/10 rounded-full blur-2xl animate-pulse" />
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-0 border border-dashed border-secondary/20 rounded-full scale-110"
               />
               <Braces className="w-16 h-16 text-secondary mb-2 relative z-10 group-hover:scale-110 transition-transform duration-500" />
               <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white relative z-10">TS Bridge Core</span>
               <div className="absolute bottom-10 whitespace-nowrap text-[8px] font-black text-secondary tracking-[0.4em] uppercase opacity-40 animate-pulse">Ready for Link</div>
            </motion.div>

             <motion.div 
               style={{ x: bridgeTitleRightX, opacity: bridgeOpacity }}
               className="absolute right-0 top-1/2 -translate-y-1/2 w-80 p-8 rounded-[3rem] bg-white/[0.02] border border-white/10 backdrop-blur-2xl space-y-6 group shadow-2xl hover:border-blue-500/30 transition-colors duration-500"
             >
                <div className="flex items-center justify-between">
                   <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]"><Zap className="w-6 h-6 fill-blue-500" /></div>
                   <div className="px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest border border-blue-500/20">iOS JSI</div>
                </div>
                <div className="space-y-3">
                   <h3 className="text-2xl font-black uppercase text-white tracking-tighter">Swift Bridge</h3>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div animate={{ width: ['0%', '100%'] }} transition={{ duration: 2.5, repeat: Infinity }} className="h-full bg-blue-500 shadow-[0_0_10 Lpx_rgba(59,130,246,0.8)]" />
                   </div>
                   <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-40">Compiling Mach-O...</p>
                </div>
             </motion.div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent z-10" />
      </section>

      {/* CLOUD STORY CHAPTER */}
      <section ref={cloudRef} className="relative z-[60] bg-black py-40 px-8 overflow-hidden">
        <CloudNeuralScene scrollProgress={cloudSmooth} />

        <div className="max-w-7xl mx-auto flex flex-col items-center relative z-10">
           <div className="text-center space-y-6 mb-24">
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               className="inline-flex items-center gap-2 text-emerald-400 font-black uppercase tracking-[0.4em] text-[10px] bg-emerald-400/5 px-4 py-1.5 rounded-full border border-emerald-400/20"
             >
               <Database className="w-4 h-4" /> Real-time Cloud Integration
             </motion.div>
             <motion.h2 
               initial={{ opacity: 0, scale: 0.9 }}
               whileInView={{ opacity: 1, scale: 1 }}
               className="text-5xl md:text-8xl font-black uppercase tracking-tighter text-white leading-none"
             >
               Live Data <br /><span className="text-emerald-400">Auto-Link.</span>
             </motion.h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full">
              {[
                { title: 'Firestore Sync', desc: 'Real-time document streaming. Forge automatically generates Zod schemas for your Firestore collections.', icon: <Database className="text-orange-500" /> },
                { title: 'Auth Pro', icon: <Lock className="text-blue-500" />, desc: 'Standardized authentication flows. Login, Signup, and Social hooks ready for deployment.' },
                { title: 'Cloud Storage', icon: <HardDrive className="text-emerald-500" />, desc: 'High-performance media hosting. Auto-detect image and video uploads to Google Cloud buckets.' },
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="space-y-6 p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  <Button variant="link" asChild className="text-primary font-black uppercase tracking-widest p-0 h-auto text-[10px] group">
                    <Link href="#">
                      Learn More <ChevronRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </motion.div>
              ))}
           </div>
        </div>
      </section>

      {/* PRICING STORY CHAPTER */}
      <PricingSection />

      {/* FINAL STORY CHAPTER (THE CTA) */}
      <section className="py-80 text-center px-6 relative overflow-hidden bg-black z-[70]">
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-black to-transparent z-10" />
        <div className="relative z-10 space-y-16">
           <div className="space-y-4">
             <h2 className="text-8xl md:text-[14rem] font-black tracking-tighter uppercase leading-[0.8] text-white">
               BUILD <br /> <span className="text-primary">FASTER.</span>
             </h2>
             <p className="text-muted-foreground uppercase tracking-[0.5em] text-sm font-black">Join the next generation of mobile architects.</p>
           </div>
           <Button asChild size="lg" className="h-24 px-16 text-2xl font-black bg-primary hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/30 group text-white">
             <Link href="/editor">
               Launch Forge Studio
               <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-3 transition-transform" />
             </Link>
           </Button>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl aspect-square bg-primary/20 blur-[200px] pointer-events-none rounded-full" />
      </section>

      <footer className="py-24 bg-[#050505] px-12 relative z-[70] border-t border-white/5">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black to-transparent z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="text-white w-5 h-5 fill-white" />
                </div>
                <span className="font-black text-lg uppercase tracking-widest text-white">Forge Studio</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium max-w-sm">
                The world's most advanced AI-native workspace for professional React Native and Expo development. Bridging the gap between vision and production.
              </p>
            </div>
            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Resources</h4>
               <ul className="space-y-4 text-xs text-muted-foreground font-bold uppercase tracking-tighter">
                  <li><Link href="#" className="hover:text-primary transition-colors">Documentation</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">API Reference</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Showcase</Link></li>
               </ul>
            </div>
            <div className="space-y-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Company</h4>
               <ul className="space-y-4 text-xs text-muted-foreground font-bold uppercase tracking-tighter">
                  <li><Link href="#" className="hover:text-primary transition-colors">About</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Careers</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Privacy</Link></li>
               </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 text-white">© 2026 Forge AI Studio. All rights reserved.</p>
            <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
               <Github className="w-5 h-5 cursor-pointer text-white" />
               <Twitter className="w-5 h-5 cursor-pointer text-white" />
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 15s ease infinite;
        }
      `}</style>
    </div>
  );
}
