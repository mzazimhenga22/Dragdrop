
"use client";

import { motion, useTransform, MotionValue } from 'framer-motion';
import { 
  Zap, Files, Search, Sparkles, Palette, Settings, 
  Box, Smartphone, Send, Database, Check, Layout,
  Code2, FileCode, MousePointer2, Layers, Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditorMockupProps {
  progress: MotionValue<number>;
}

export function EditorMockup({ progress }: EditorMockupProps) {
  // Adjusted thresholds to start much earlier so it's not "blank"
  const sidebarX = useTransform(progress, [0.05, 0.25], [-300, 0]);
  const inspectorX = useTransform(progress, [0.05, 0.25], [300, 0]);
  const canvasScale = useTransform(progress, [0.1, 0.3], [0.8, 1]);
  const canvasOpacity = useTransform(progress, [0.05, 0.2], [0, 1]);
  const promptY = useTransform(progress, [0.25, 0.45], [100, 0]);
  const promptOpacity = useTransform(progress, [0.25, 0.35], [0, 1]);

  return (
    <div className="relative w-full max-w-6xl mx-auto h-[750px] perspective-1000 overflow-hidden rounded-[3.5rem] border border-white/10 bg-[#050505] shadow-[0_50px_100px_rgba(0,0,0,0.8)] border-t-primary/20">
      
      {/* Activity Bar Mock */}
      <motion.div 
        style={{ x: sidebarX }}
        className="absolute left-0 top-0 bottom-0 w-16 bg-[#0d0d0d] border-r border-white/5 flex flex-col items-center py-6 gap-6 z-50 shadow-2xl"
      >
        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary shadow-lg shadow-primary/20 ring-1 ring-primary/40">
          <Zap className="w-5 h-5 fill-primary" />
        </div>
        {[Files, Search, Sparkles, Palette, Settings].map((Icon, i) => (
          <div key={i} className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-all hover:bg-white/5", 
            i === 2 ? "text-primary bg-primary/10 shadow-[0_0_15px_rgba(213,74,247,0.2)]" : "text-muted-foreground/40"
          )}>
            <Icon className="w-5 h-5" />
          </div>
        ))}
      </motion.div>

      {/* Sidebar Explorer Mock */}
      <motion.div 
        style={{ x: sidebarX, opacity: canvasOpacity }}
        className="absolute left-16 top-0 bottom-0 w-52 bg-[#0a0a0a] border-r border-white/5 p-4 space-y-6 hidden md:block z-40"
      >
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30">Explorer</span>
          <Files className="w-3 h-3 text-white/20" />
        </div>
        <div className="space-y-4">
           <div className="space-y-1">
             <div className="text-[9px] font-bold text-white/10 uppercase mb-2">Open Editors</div>
             <div className="flex items-center gap-2 px-2 py-1.5 bg-primary/10 rounded-md border border-primary/20">
                <FileCode className="w-3 h-3 text-primary" />
                <span className="text-[10px] text-white font-medium">HomeScreen.tsx</span>
             </div>
           </div>
           <div className="space-y-2">
             <div className="text-[9px] font-bold text-white/10 uppercase mb-2">Forge-Project</div>
             {['src', 'components', 'ai', 'screens'].map((folder) => (
               <div key={folder} className="flex items-center gap-2 px-2 text-[10px] text-white/40 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                  {folder}
               </div>
             ))}
           </div>
        </div>
      </motion.div>

      {/* Editor Main Canvas */}
      <motion.div 
        style={{ scale: canvasScale, opacity: canvasOpacity }}
        className="absolute inset-0 left-16 md:left-[272px] right-[280px] flex flex-col bg-[#020202] canvas-grid"
      >
        {/* Mock Header */}
        <div className="h-11 border-b border-white/5 bg-black/60 backdrop-blur-md flex items-center px-6 justify-between z-20">
           <div className="flex items-center gap-4">
             <div className="flex gap-1.5">
               <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
               <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
               <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
             </div>
             <div className="h-4 w-px bg-white/10 mx-2" />
             <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">src / screens / <span className="text-white">HomeScreen.tsx</span></span>
           </div>
           <div className="flex gap-1.5 bg-white/5 p-1 rounded-lg border border-white/5">
              <div className="px-3 py-1 rounded-md bg-primary/20 text-primary text-[9px] font-black uppercase shadow-sm">Design</div>
              <div className="px-3 py-1 rounded-md text-muted-foreground/40 text-[9px] font-black uppercase hover:text-white transition-colors">Code</div>
           </div>
        </div>

        {/* Central Device Rendering Area */}
        <div className="flex-1 flex items-center justify-center p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-mesh opacity-30 animate-pulse" />
          
          <div className="relative w-[300px] h-[580px] rounded-[3.5rem] border-[12px] border-[#1a1a1a] bg-black shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col group transform-gpu hover:scale-105 transition-transform duration-700">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-[#1a1a1a] rounded-b-3xl z-30" />
             
             {/* Device UI Mockup */}
             <div className="flex-1 bg-gradient-to-b from-primary/5 to-black p-8 pt-16 flex flex-col gap-8">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-2xl">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div className="flex gap-1">
                    <div className="w-6 h-6 rounded-full bg-white/5" />
                    <div className="w-6 h-6 rounded-full bg-white/5" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="h-8 w-48 bg-white/10 rounded-xl" />
                  <div className="h-4 w-32 bg-white/5 rounded-full opacity-40" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                   {[1, 2, 3, 4].map(i => (
                     <div key={i} className="aspect-square bg-white/[0.03] border border-white/5 rounded-3xl flex flex-col items-center justify-center gap-3 group/item">
                        <Box className="w-8 h-8 text-white/10 group-hover/item:text-primary transition-colors" />
                        <div className="h-1.5 w-12 bg-white/5 rounded-full" />
                     </div>
                   ))}
                </div>
                
                <div className="mt-auto h-16 w-full bg-white/5 rounded-2xl border border-white/10 flex items-center justify-around">
                   {[Layout, Layers, Search, Settings].map((Icon, i) => (
                     <Icon key={i} className={cn("w-4 h-4", i === 0 ? "text-primary" : "text-white/20")} />
                   ))}
                </div>
             </div>

             <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/20 rounded-full z-30" />
          </div>

          {/* Floating UI Elements */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-24 right-12 p-4 rounded-2xl bg-[#0d0d0d]/80 backdrop-blur-xl border border-primary/30 shadow-2xl z-40 hidden lg:flex items-center gap-3"
          >
             <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary"><Sparkles className="w-4 h-4" /></div>
             <div className="space-y-1">
                <div className="text-[10px] font-black uppercase text-white tracking-widest">Synthesis active</div>
                <div className="text-[8px] text-primary font-bold uppercase tracking-tighter">Optimizing for SDK 55</div>
             </div>
          </motion.div>
        </div>

        {/* Floating Prompt Bar Mock */}
        <motion.div 
          style={{ y: promptY, opacity: promptOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 z-[60]"
        >
          <div className="bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-2.5 flex items-center gap-4 shadow-[0_25px_60px_rgba(0,0,0,0.6)] ring-1 ring-white/5">
             <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                <Sparkles className="w-5 h-5 animate-pulse" />
             </div>
             <div className="flex-1 text-[12px] font-semibold text-white/80">
                Architect a high-fidelity <span className="text-primary font-black">Social Feed</span>...
             </div>
             <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 active:scale-90 transition-transform cursor-pointer">
                <Send className="w-5 h-5" />
             </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Inspector Panel Mock */}
      <motion.div 
        style={{ x: inspectorX }}
        className="absolute right-0 top-0 bottom-0 w-[280px] bg-[#0a0a0a] border-l border-white/5 p-6 space-y-8 z-50 shadow-2xl"
      >
        <div className="space-y-4">
           <div className="flex justify-between items-center px-1">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30">Inspector</h4>
              <Settings className="w-3.5 h-3.5 text-muted-foreground/40" />
           </div>
           
           <div className="bg-white/5 border border-white/5 rounded-xl p-1 grid grid-cols-2 h-9">
              <div className="bg-primary/20 text-primary text-[9px] font-black uppercase flex items-center justify-center rounded-lg">Props</div>
              <div className="text-white/20 text-[9px] font-black uppercase flex items-center justify-center">Style</div>
           </div>

           <div className="space-y-3">
              <div className="text-[9px] font-bold text-primary uppercase px-1 tracking-tighter">Selected Node</div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-4 group cursor-pointer hover:bg-white/[0.05] transition-colors">
                 <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <Box className="w-5 h-5" />
                 </div>
                 <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-white block">PostCard</span>
                    <span className="text-[8px] font-mono text-white/20 block">#HomeScreen_22</span>
                 </div>
              </div>
           </div>
        </div>
        
        <div className="space-y-6 pt-6 border-t border-white/5">
           <div className="text-[9px] font-bold text-white/30 uppercase px-1 tracking-widest">Layout Tokens</div>
           <div className="space-y-6 px-1">
              {[
                { label: 'Padding', value: '24', icon: <MousePointer2 className="w-3 h-3" /> },
                { label: 'Radius', value: '32', icon: <Cpu className="w-3 h-3" /> },
                { label: 'Elevation', value: '12', icon: <Layers className="w-3 h-3" /> },
              ].map((token, i) => (
                <div key={i} className="space-y-3">
                   <div className="flex justify-between text-[10px] uppercase font-bold text-white/60 items-center">
                     <span className="flex items-center gap-2">{token.icon} {token.label}</span>
                     <span className="text-primary font-mono">{token.value}px</span>
                   </div>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden p-[1px]">
                      <div className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(213,74,247,0.5)]" style={{ width: `${(Number(token.value) / 40) * 100}%` }} />
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="pt-8 space-y-4">
           <div className="text-[9px] font-bold text-sky-400 uppercase flex items-center gap-2 px-1 tracking-widest">
              <Database className="w-3.5 h-3.5" /> Data Binding
           </div>
           <div className="p-4 rounded-2xl bg-sky-500/5 border border-sky-500/10 flex items-center justify-between group cursor-pointer hover:bg-sky-500/10 transition-all">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-white block">trending_feed.json</span>
                <span className="text-[8px] text-sky-400/60 block font-mono">Mapped to ProductGrid</span>
              </div>
              <div className="w-6 h-6 rounded-full bg-sky-500/20 flex items-center justify-center"><Check className="w-3 h-3 text-sky-400" /></div>
           </div>
        </div>
      </motion.div>

      {/* Mock Status Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-7 bg-primary flex items-center justify-between px-4 z-[70] text-[9px] font-black uppercase tracking-widest text-primary-foreground">
         <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-white/20" /> SDK 55.0.0</span>
            <span className="opacity-50">Branch: feature/synthesis</span>
         </div>
         <div className="flex items-center gap-4">
            <span>Ln 122, Col 4</span>
            <span className="bg-white/20 px-2 py-0.5 rounded">UTF-8</span>
         </div>
      </div>
    </div>
  );
}
