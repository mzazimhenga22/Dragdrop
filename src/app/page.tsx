
"use client";

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate } from 'framer-motion';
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
  Cpu as CpuNode
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { EditorMockup } from '@/components/landing/editor-mockup';
import { DualDeviceShowcase } from '@/components/landing/dual-device-showcase';

// Dynamically import Three.js scenes with black loading states to prevent white flashes
const Forge3DScene = dynamic(() => import('@/components/forge-3d-scene'), { 
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-black" />
});

const DesignShowcase3D = dynamic(() => import('@/components/design-showcase-3d'), { 
  ssr: false,
  loading: () => <div className="w-full max-w-6xl mx-auto h-[700px] md:h-[650px] bg-black rounded-[4rem] animate-pulse" />
});

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const workflowRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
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

  const backgroundGlow = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, hsla(var(--primary) / 0.15), transparent 80%)`;

  // Cinematic transforms
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const workflowSmooth = useSpring(workflowProgress, { stiffness: 100, damping: 30 });
  const editorSmooth = useSpring(editorProgress, { stiffness: 100, damping: 30 });
  const stackSmooth = useSpring(stackProgress, { stiffness: 100, damping: 30 });
  
  // Hero Section Transforms
  const heroScale = useTransform(smoothProgress, [0, 0.2], [1, 0.8]);
  const heroRotateX = useTransform(smoothProgress, [0, 0.2], [0, 20]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.2], [0, -50]);
  
  // Device Showcase Transforms
  const deviceShowcaseOpacity = useTransform(smoothProgress, [0.15, 0.3, 0.5, 0.6], [0, 1, 1, 0]);
  const deviceShowcaseScale = useTransform(smoothProgress, [0.15, 0.3], [0.8, 1]);

  // Workflow Transforms
  const codeScale = useTransform(workflowSmooth, [0.1, 0.4], [0.8, 1]);
  const codeOpacity = useTransform(workflowSmooth, [0.1, 0.2], [0, 1]);
  const codeRotate = useTransform(workflowSmooth, [0.1, 0.4], [5, 0]);

  // Editor Showcase Transforms
  const editorGlowOpacity = useTransform(editorSmooth, [0.1, 0.4, 0.8], [0, 0.6, 0]);

  // Stack/Native Bridge Transforms (Convergence Logic)
  const bridgeProgress = useTransform(stackSmooth, [0.1, 0.5], [0, 1]);
  const bridgeOpacity = useTransform(stackSmooth, [0.1, 0.3], [0, 1]);
  const bridgeScale = useTransform(stackSmooth, [0.1, 0.4], [0.8, 1]);
  
  const bridgeTitleLeftX = useTransform(stackSmooth, [0.05, 0.3], [-1500, 0]);
  const bridgeTitleRightX = useTransform(stackSmooth, [0.05, 0.3], [1500, 0]);
  const bridgeSubtitleY = useTransform(stackSmooth, [0.2, 0.4], [300, 0]);
  const bridgeSubtitleOpacity = useTransform(stackSmooth, [0.2, 0.4], [0, 1]);
  const bridgeSubtitleScale = useTransform(stackSmooth, [0.2, 0.4], [0.5, 1]);

  if (!mounted) return <div className="bg-black min-h-screen" />;

  return (
    <div ref={containerRef} className={cn("relative bg-[#020202] text-foreground selection:bg-primary/30 overflow-x-hidden", "min-h-[600vh] lg:min-h-[1200vh]")}>
      {/* Background Vignette */}
      <div className="fixed inset-0 z-[1] pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 py-6 bg-background/20 backdrop-blur-2xl border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="text-white w-6 h-6 fill-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">Forge AI</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
          <Link href="#workflow" className="hover:text-primary transition-colors">Workflow</Link>
          <Link href="#stack" className="hover:text-primary transition-colors">Native Stack</Link>
          <div className="flex items-center gap-2 text-primary/80">
            <Sparkles className="w-3 h-3" />
            <span className="tracking-widest">Gemini 2.5 Flash</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 rounded-full shadow-2xl shadow-primary/20 h-11">
            <Link href="/editor">Open Studio <ArrowRight className="ml-2 w-4 h-4" /></Link>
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
              The World's First AI Native Expo IDE
            </motion.div>
            <h1 className="text-7xl md:text-[10rem] font-black tracking-tighter leading-[0.8] uppercase">
              DRAG. DROP. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">CODE AI.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
              Synthesize production-ready React Native apps with visual drag-and-drop and the reasoning power of Gemini.
            </p>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="relative max-w-2xl mx-auto group"
            onMouseMove={handleMouseMove}
            ref={promptRef}
          >
            <motion.div 
              className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: backgroundGlow }}
            />
            
            <div className="relative bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-2xl overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                <Command className="w-5 h-5 text-muted-foreground" />
              </div>
              <input 
                type="text"
                placeholder="Describe your mobile vision..."
                className="bg-transparent border-0 focus:ring-0 text-lg w-full placeholder:text-muted-foreground/50 text-white"
                value={promptValue}
                onChange={(e) => setPromptValue(e.target.value)}
              />
              <Button asChild size="icon" className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/80 transition-transform active:scale-90">
                <Link href="/editor"><Send className="w-4 h-4" /></Link>
              </Button>
            </div>
          </motion.div>

          {/* FEATURE CARDS BELOW INPUT */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20"
          >
            {[
              { title: 'AI Synthesis', icon: <Sparkles className="w-5 h-5" />, desc: 'Prompt to Production' },
              { title: 'Visual Forge', icon: <MousePointer2 className="w-5 h-5" />, desc: 'Drag & Drop UI' },
              { title: 'Cloud Sync', icon: <Cloud className="w-5 h-5" />, desc: 'Firebase Ready' },
              { title: 'Native Bridge', icon: <CpuIcon className="w-5 h-5" />, desc: 'Kotlin & Swift' },
            ].map((card, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md hover:bg-white/[0.05] hover:border-primary/20 transition-all group text-left">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                  {card.icon}
                </div>
                <h3 className="text-xs font-black uppercase tracking-widest text-white mb-1">{card.title}</h3>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">{card.desc}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* CHAPTER 2: DUAL DEVICE SHOWCASE OVERLAY */}
        <motion.div 
          style={{ opacity: deviceShowcaseOpacity, scale: deviceShowcaseScale }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="w-full h-full flex flex-col items-center justify-center px-8">
            <div className="text-center space-y-4 mb-20">
               <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">One Prompt. <br /><span className="text-primary">Two Worlds.</span></h2>
               <p className="text-muted-foreground uppercase tracking-[0.5em] text-[10px] font-black">Synthesize Cross-Platform Native Excellence</p>
            </div>
            <DualDeviceShowcase progress={smoothProgress} />
          </div>
        </motion.div>
      </div>

      {/* MARQUEE SECTION */}
      <section className="relative z-[60] py-20 bg-black overflow-hidden border-y border-white/5">
        <div className="flex whitespace-nowrap animate-marquee gap-20 items-center">
          {[
            { name: 'Expo', icon: <Smartphone /> },
            { name: 'Firebase', icon: <Database /> },
            { name: 'React Native', icon: <Code2 /> },
            { name: 'Kotlin', icon: <Terminal /> },
            { name: 'Swift', icon: <Zap /> },
            { name: 'Gemini', icon: <Sparkles /> },
            { name: 'Github', icon: <Github /> },
            { name: 'Cloud', icon: <Cloud /> },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default group">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:text-primary transition-colors text-white">
                {item.icon}
              </div>
              <span className="text-2xl font-black tracking-tighter uppercase text-white">{item.name}</span>
            </div>
          ))}
          {/* Duplicate for infinite effect */}
          {[
            { name: 'Expo', icon: <Smartphone /> },
            { name: 'Firebase', icon: <Database /> },
            { name: 'React Native', icon: <Code2 /> },
            { name: 'Kotlin', icon: <Terminal /> },
            { name: 'Swift', icon: <Zap /> },
            { name: 'Gemini', icon: <Sparkles /> },
            { name: 'Github', icon: <Github /> },
            { name: 'Cloud', icon: <Cloud /> },
          ].map((item, i) => (
            <div key={`dup-${i}`} className="flex items-center gap-4 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default group">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:text-primary transition-colors text-white">
                {item.icon}
              </div>
              <span className="text-2xl font-black tracking-tighter uppercase text-white">{item.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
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
                  From Prompt to <br /><span className="text-primary">Production.</span>
                </motion.h2>
              </div>
              
              <div className="space-y-12 relative">
                {/* Vertical Line Connector */}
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
              
              {/* Cinematic Code Synthesis Visual */}
              <div className="relative aspect-square rounded-[3.5rem] border border-white/10 bg-[#050505]/80 backdrop-blur-xl overflow-hidden p-1">
                <div className="h-full w-full rounded-[3.2rem] bg-black/40 overflow-hidden flex flex-col">
                  
                  {/* Fake IDE Header */}
                  <div className="h-10 border-b border-white/5 flex items-center px-6 gap-2 bg-white/[0.02]">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
                    </div>
                    <div className="ml-auto text-[8px] font-black text-primary/40 tracking-widest uppercase">Synthesizing Logic...</div>
                  </div>

                  {/* Typing Animation Area */}
                  <div className="flex-1 p-8 space-y-6">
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

                    {/* AI Scan Line Overlay */}
                    <motion.div 
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                      className="absolute left-0 right-0 h-px bg-primary/40 shadow-[0_0_15px_rgba(213,74,247,0.8)] z-10 pointer-events-none"
                    />

                    {/* Floating Component Particles */}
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
                            <Code2 className="w-10 h-10" />
                         </motion.div>
                         <motion.div 
                            animate={{ y: [0, -20, 0], x: [0, 20, 0] }}
                            transition={{ duration: 7, repeat: Infinity, delay: 2 }}
                            className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 backdrop-blur-md shadow-2xl"
                         >
                            <Smartphone className="w-10 h-10" />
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

      {/* EDITOR UI SHOWCASE SECTION */}
      <section ref={editorRef} className="relative z-[60] bg-[#020202] py-40 px-8 overflow-hidden">
        {/* Cinematic Data Synthesis Bridge Visuals */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {/* Energy Beams Flowing Down */}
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
            <motion.path 
              d="M 30% 0 Q 40% 500 50% 1000" 
              stroke="url(#beamGradient)" 
              strokeWidth="1" 
              strokeDasharray="5 15" 
              animate={{ strokeDashoffset: [0, -150] }} 
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="hidden lg:block"
            />
            <motion.path 
              d="M 70% 0 Q 60% 500 50% 1000" 
              stroke="url(#beamGradient)" 
              strokeWidth="1" 
              strokeDasharray="5 15" 
              animate={{ strokeDashoffset: [0, -120] }} 
              transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
              className="hidden lg:block"
            />
          </svg>
          
          {/* Pulse Rings */}
          <motion.div 
            style={{ opacity: editorGlowOpacity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 blur-[120px] animate-pulse"
          />
        </div>

        <div className="max-w-7xl mx-auto space-y-24 flex flex-col items-center relative z-10">
          <div className="text-center space-y-6 max-w-3xl relative">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-3 text-primary font-black uppercase tracking-[0.5em] text-[11px] mb-4 bg-primary/5 px-6 py-2 rounded-full border border-primary/20 backdrop-blur-md"
            >
              <Braces className="w-4 h-4" /> The Forge Interface
            </motion.div>
            
            <h2 className="text-6xl md:text-9xl font-black uppercase tracking-tighter text-white leading-[0.8] drop-shadow-2xl">
              The Most Powerful <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-pulse">Visual IDE.</span>
            </h2>
            
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-center gap-4 flex-wrap"
            >
              {['Design visually', 'architect logically', 'build natively'].map((text, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-primary/40" />
                  <span className="text-muted-foreground text-sm uppercase tracking-[0.3em] font-black">{text}</span>
                  {i < 2 && <div className="w-8 h-px bg-white/5 mx-2" />}
                </div>
              ))}
            </motion.div>
          </div>

          {/* AMAZING EDITOR UI ANIMATION */}
          <div className="relative group w-full">
            <div className="absolute -inset-10 bg-primary/10 blur-[150px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <EditorMockup progress={editorSmooth} />
            
            {/* Visual Synthesis Beams Flowing into IDE */}
            <div className="absolute top-0 left-0 right-0 h-40 overflow-hidden pointer-events-none opacity-40">
               {[...Array(5)].map((_, i) => (
                 <motion.div 
                    key={i}
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 400, opacity: [0, 1, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.7, ease: "linear" }}
                    className="absolute w-px h-20 bg-gradient-to-b from-transparent via-primary to-transparent"
                    style={{ left: `${20 + i * 15}%` }}
                 />
               ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-5xl">
            {[
              { label: 'Activity Bar', desc: 'Rapid navigation', icon: <Activity className="w-5 h-5 text-primary" /> },
              { label: 'Visual Canvas', desc: 'Drag & Drop UI', icon: <MousePointer2 className="w-5 h-5 text-secondary" /> },
              { label: 'AI Architect', desc: 'Contextual code generation', icon: <Sparkles className="w-5 h-5 text-primary" /> },
              { label: 'Data Binding', icon: <Database className="w-5 h-5 text-secondary" />, desc: 'Live API linking' },
            ].map((feature, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -5 }}
                className="text-center space-y-4 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-all hover:bg-white/[0.04]"
              >
                 <div className="w-12 h-12 rounded-2xl bg-black/40 border border-white/5 mx-auto flex items-center justify-center">
                    {feature.icon}
                 </div>
                 <div className="space-y-1">
                    <div className="text-lg font-black text-white uppercase tracking-tighter">{feature.label}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">{feature.desc}</div>
                 </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D DESIGN SHOWCASE */}
      <section className="relative z-[60] bg-[#020202] py-40 px-8 border-b border-white/5">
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
            <Button variant="link" className="text-primary font-black uppercase tracking-widest p-0 h-auto group text-xs">
              Explore Component Library <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Button>
          </div>
          <DesignShowcase3D />
        </div>
      </section>

      {/* TECHNICAL STACK / NATIVE BRIDGING */}
      <section id="stack" ref={stackRef} className="relative z-[60] bg-black py-40 px-8 border-b border-white/5 overflow-hidden">
        {/* Cinematic Neural Background */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-full bg-[radial-gradient(ellipse_at_center,rgba(85,56,224,0.1),transparent_70%)]" />
           <motion.div 
             animate={{ rotate: 360 }}
             transition={{ duration: 100, repeat: Infinity, ease: 'linear' }}
             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border border-secondary/5 rounded-full"
           />
        </div>

        <div className="max-w-7xl mx-auto space-y-40 relative z-10">
          <div className="text-center space-y-8 flex flex-col items-center">
            <motion.div 
              style={{ opacity: bridgeOpacity, scale: bridgeScale }}
              className="inline-flex items-center gap-3 text-secondary font-black uppercase tracking-[0.5em] text-[11px] bg-secondary/5 px-6 py-2 rounded-full border border-secondary/20 backdrop-blur-md"
            >
              <Network className="w-4 h-4" /> Native Module Intelligence
            </motion.div>
            
            {/* CONVERGENCE TITLE ANIMATION */}
            <motion.h2 
              className="text-6xl md:text-[9rem] font-black uppercase tracking-tighter text-white leading-[0.8] mb-8"
            >
              <motion.span style={{ x: bridgeTitleLeftX, display: 'inline-block' }}>Bridge the</motion.span> <br />
              <motion.span style={{ x: bridgeTitleRightX, display: 'inline-block' }} className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">Native Gap.</motion.span>
            </motion.h2>
            
            <motion.p 
              style={{ y: bridgeSubtitleY, opacity: bridgeSubtitleOpacity, scale: bridgeSubtitleScale }}
              className="text-muted-foreground text-sm md:text-lg uppercase tracking-[0.4em] font-medium max-w-2xl mx-auto"
            >
              Automated JSI Bridging for performance-critical logic.
            </motion.p>
          </div>

          {/* CINEMATIC NATIVE BRIDGE VISUAL */}
          <div className="relative h-[600px] w-full flex items-center justify-center">
            
            {/* Energy Flow Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
               <motion.path 
                 d="M 25% 50% Q 50% 50% 50% 50%" 
                 stroke="url(#flowGradient)" 
                 strokeWidth="2" 
                 fill="none" 
                 initial={{ pathLength: 0 }}
                 whileInView={{ pathLength: 1 }}
                 transition={{ duration: 1.5 }}
               />
               <motion.path 
                 d="M 75% 50% Q 50% 50% 50% 50%" 
                 stroke="url(#flowGradient)" 
                 strokeWidth="2" 
                 fill="none" 
                 initial={{ pathLength: 0 }}
                 whileInView={{ pathLength: 1 }}
                 transition={{ duration: 1.5 }}
               />
               <defs>
                 <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                   <stop offset="0%" stopColor="hsl(var(--secondary))" />
                   <stop offset="100%" stopColor="hsl(var(--primary))" />
                 </linearGradient>
               </defs>
            </svg>

            {/* Central TypeScript Core */}
            <motion.div 
              style={{ scale: bridgeScale }}
              className="z-30 w-48 h-48 rounded-full bg-black border-4 border-secondary/40 flex flex-col items-center justify-center shadow-[0_0_100px_rgba(85,56,224,0.4)] relative group"
            >
               <div className="absolute inset-0 bg-secondary/20 rounded-full blur-2xl animate-pulse" />
               <div className="relative flex flex-col items-center">
                  <Braces className="w-12 h-12 text-secondary mb-2" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">TS Bridge</span>
               </div>
               
               {/* Orbital Code Nodes */}
               {[...Array(4)].map((_, i) => (
                 <motion.div 
                    key={i}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10 + i * 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-[-40px] pointer-events-none"
                 >
                    <div className="w-1.5 h-1.5 rounded-full bg-secondary/60 shadow-[0_0_10px_rgba(85,56,224,1)]" style={{ transform: `rotate(${i * 90}deg)` }} />
                 </motion.div>
               ))}
            </motion.div>

            {/* Android / Kotlin Node */}
            <motion.div 
              initial={{ x: -200, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="absolute left-[10%] z-20 w-80 p-8 rounded-[3rem] bg-white/[0.02] border border-white/5 backdrop-blur-xl group hover:border-orange-500/40 transition-all hover:bg-orange-500/[0.03]"
            >
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                     <Terminal className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase text-white tracking-tight">Kotlin Core</h3>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                       <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Android Native JSI</span>
                    </div>
                  </div>
               </div>
               <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                 Synthesize high-performance Android modules. Forge bridges TypeScript calls directly to Kotlin via the high-speed JSI layer.
               </p>
               <div className="flex gap-2">
                  <div className="px-2.5 py-1 rounded-md bg-white/5 text-[8px] font-black text-white/40 uppercase tracking-widest border border-white/5">Android Native</div>
                  <div className="px-2.5 py-1 rounded-md bg-white/5 text-[8px] font-black text-white/40 uppercase tracking-widest border border-white/5">Hermes Engine</div>
               </div>
               
               {/* Hover Preview Code */}
               <div className="mt-6 p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-[9px] text-orange-400/60 opacity-0 group-hover:opacity-100 transition-opacity">
                  @ExpoMethod<br />
                  fun syncData(id: String) {'{'}<br />
                  &nbsp;&nbsp;NativeBridge.exec(id)<br />
                  {'}'}
               </div>
            </motion.div>

            {/* iOS / Swift Node */}
            <motion.div 
              initial={{ x: 200, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="absolute right-[10%] z-20 w-80 p-8 rounded-[3rem] bg-white/[0.02] border border-white/5 backdrop-blur-xl group hover:border-blue-500/40 transition-all hover:bg-blue-500/[0.03]"
            >
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                     <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase text-white tracking-tight">Swift Runtime</h3>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                       <span className="text-[9px] font-black uppercase tracking-widest text-white/40">iOS Native JSI</span>
                    </div>
                  </div>
               </div>
               <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                 Harness Apple-native frameworks like CoreML and HealthKit. Swift modules are automatically bridged into the Expo runtime.
               </p>
               <div className="flex gap-2">
                  <div className="px-2.5 py-1 rounded-md bg-white/5 text-[8px] font-black text-white/40 uppercase tracking-widest border border-white/5">iOS Native</div>
                  <div className="px-2.5 py-1 rounded-md bg-white/5 text-[8px] font-black text-white/40 uppercase tracking-widest border border-white/5">Core Vision</div>
               </div>

               {/* Hover Preview Code */}
               <div className="mt-6 p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-[9px] text-blue-400/60 opacity-0 group-hover:opacity-100 transition-opacity">
                  @objc(syncData:)<br />
                  func syncData(_ id: String) {'{'}<br />
                  &nbsp;&nbsp;NativeBridge.dispatch(id)<br />
                  {'}'}
               </div>
            </motion.div>
          </div>

          {/* FINAL CTA BOX IN STACK SECTION */}
          <div className="max-w-4xl mx-auto p-12 rounded-[4rem] bg-gradient-to-br from-white/[0.03] to-transparent border border-white/10 text-center space-y-8 relative overflow-hidden group">
             <div className="absolute inset-0 bg-mesh opacity-5 group-hover:opacity-10 transition-opacity" />
             <div className="space-y-4 relative z-10">
                <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">Full Native Control. <br /><span className="text-secondary">Zero Friction.</span></h3>
                <p className="text-muted-foreground text-sm uppercase tracking-[0.4em] font-medium max-w-lg mx-auto leading-loose">
                  Forge AI handles the complex bridging code, leaving you with pure native performance.
                </p>
             </div>
             <Button asChild variant="outline" className="h-14 px-12 rounded-2xl border-white/10 text-white font-black uppercase tracking-widest hover:bg-white/5 relative z-10">
                <Link href="/editor">Launch Bridge Architect <ArrowRight className="ml-3 w-5 h-5" /></Link>
             </Button>
          </div>
        </div>
      </section>

      {/* CLOUD CONNECTIVITY SECTION */}
      <section className="relative z-[60] bg-black py-40 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
           <div className="text-center space-y-6 mb-24">
             <div className="inline-flex items-center gap-2 text-emerald-400 font-black uppercase tracking-[0.4em] text-[10px]">
               <Database className="w-4 h-4" /> Real-time Cloud Integration
             </div>
             <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter text-white leading-none">Live Data <br /><span className="text-emerald-400">Auto-Link.</span></h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full">
              {[
                { title: 'Firestore Sync', desc: 'Real-time document streaming. Forge automatically generates Zod schemas for your Firestore collections.', icon: <Database className="text-orange-500" /> },
                { title: 'Auth Pro', icon: <Lock className="text-blue-500" />, desc: 'Standardized authentication flows. Login, Signup, and Social hooks ready for deployment.' },
                { title: 'Cloud Storage', icon: <HardDrive className="text-emerald-500" />, desc: 'High-performance media hosting. Auto-detect image and video uploads to Google Cloud buckets.' },
              ].map((item, i) => (
                <div key={i} className="space-y-6 p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all">
                  <div className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  <Button variant="link" className="text-primary font-black uppercase tracking-widest p-0 h-auto text-[10px] group">
                    Learn More <ChevronRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-80 text-center px-6 relative overflow-hidden bg-black z-[70]">
        <div className="relative z-10 space-y-16">
           <div className="space-y-4">
             <h2 className="text-8xl md:text-[14rem] font-black tracking-tighter uppercase leading-[0.8] text-white">
               BUILD <br /> <span className="text-primary">FASTER.</span>
             </h2>
             <p className="text-muted-foreground uppercase tracking-[0.5em] text-sm">Join the next generation of mobile architects.</p>
           </div>
           <Button asChild size="lg" className="h-24 px-16 text-2xl font-black bg-primary hover:bg-primary/90 rounded-full shadow-2xl shadow-primary/30 group">
             <Link href="/editor">
               Launch Forge IDE
               <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-3 transition-transform" />
             </Link>
           </Button>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl aspect-square bg-primary/20 blur-[200px] pointer-events-none rounded-full" />
      </section>

      {/* FOOTER */}
      <footer className="py-24 border-t border-white/5 bg-[#050505] px-12 relative z-[70]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
            <div className="col-span-1 md:col-span-1 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="text-white w-5 h-5 fill-white" />
                </div>
                <span className="font-black text-lg uppercase tracking-widest text-white">Forge AI</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                The world's most advanced AI-native workspace for professional React Native and Expo development. Bridging the gap between vision and production.
              </p>
              <div className="flex gap-4">
                 {[Github, Globe, Network].map((Icon, i) => (
                   <div key={i} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 cursor-pointer transition-all">
                      <Icon className="w-4 h-4" />
                   </div>
                 ))}
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Platform</h4>
              <ul className="space-y-3 text-xs text-muted-foreground font-medium">
                <li><Link href="#" className="hover:text-primary transition-colors">Visual Editor</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">AI Architect</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Native Bridging</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Cloud Sync</Link></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Resources</h4>
              <ul className="space-y-3 text-xs text-muted-foreground font-medium">
                <li><Link href="#" className="hover:text-primary transition-colors">SDK 55 Docs</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Component Library</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Expo Modules</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">API Reference</Link></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Company</h4>
              <ul className="space-y-3 text-xs text-muted-foreground font-medium">
                <li><Link href="#" className="hover:text-primary transition-colors">About Forge</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Contact Support</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">© 2024 Forge AI Studio. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-green-500/60">Systems Operational</span>
              </div>
              <div className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2 text-primary/60">
                <Sparkles className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">Powered by Gemini</span>
              </div>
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
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </div>
  );
}
