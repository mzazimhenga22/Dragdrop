"use client";

import { motion, useTransform, MotionValue } from 'framer-motion';
import { 
  Zap, Files, Search, Sparkles, Palette, Settings, 
  Box, Smartphone, Send, Database, Check, Layout
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditorMockupProps {
  progress: MotionValue<number>;
}

export function EditorMockup({ progress }: EditorMockupProps) {
  const sidebarX = useTransform(progress, [0.45, 0.55], [-300, 0]);
  const inspectorX = useTransform(progress, [0.45, 0.55], [300, 0]);
  const canvasScale = useTransform(progress, [0.45, 0.6], [0.8, 1]);
  const canvasOpacity = useTransform(progress, [0.45, 0.5], [0, 1]);
  const promptY = useTransform(progress, [0.55, 0.65], [100, 0]);
  const promptOpacity = useTransform(progress, [0.55, 0.6], [0, 1]);

  return (
    <div className="relative w-full max-w-6xl mx-auto h-[700px] perspective-1000 overflow-hidden rounded-[3rem] border border-white/10 bg-[#050505] shadow-[0_50px_100px_rgba(0,0,0,0.8)]">
      {/* Activity Bar Mock */}
      <motion.div 
        style={{ x: sidebarX }}
        className="absolute left-0 top-0 bottom-0 w-16 bg-[#0a0a0a] border-r border-white/5 flex flex-col items-center py-6 gap-6 z-50"
      >
        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary shadow-lg shadow-primary/20">
          <Zap className="w-5 h-5 fill-primary" />
        </div>
        {[Files, Search, Sparkles, Palette, Settings].map((Icon, i) => (
          <div key={i} className={cn("w-10 h-10 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5", i === 2 ? "text-primary bg-primary/10" : "text-muted-foreground/40")}>
            <Icon className="w-5 h-5" />
          </div>
        ))}
      </motion.div>

      {/* Editor Main Canvas */}
      <motion.div 
        style={{ scale: canvasScale, opacity: canvasOpacity }}
        className="absolute inset-0 left-16 right-[280px] flex flex-col bg-[#020202] canvas-grid"
      >
        {/* Mock Header */}
        <div className="h-12 border-b border-white/5 bg-black/40 flex items-center px-6 justify-between">
           <div className="flex items-center gap-4">
             <div className="flex gap-1.5">
               <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
               <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
               <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">src / screens / HomeScreen.tsx</span>
           </div>
           <div className="flex gap-2">
              <div className="px-3 py-1 rounded bg-primary/10 text-primary text-[9px] font-black uppercase">Design</div>
              <div className="px-3 py-1 rounded text-muted-foreground text-[9px] font-black uppercase">Code</div>
           </div>
        </div>

        {/* Central Device Rendering Area */}
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="w-[300px] h-[580px] rounded-[3rem] border-[10px] border-[#1a1a1a] bg-black shadow-2xl overflow-hidden relative group">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1a1a1a] rounded-b-2xl z-20" />
             <div className="absolute inset-0 bg-mesh opacity-40" />
             <div className="relative z-10 p-8 pt-12 space-y-6">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                   <Smartphone className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                   <div className="h-6 w-40 bg-white/10 rounded-full" />
                   <div className="h-4 w-32 bg-white/5 rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                   {[1, 2, 3, 4].map(i => (
                     <div key={i} className="aspect-square bg-white/[0.03] border border-white/5 rounded-2xl flex items-center justify-center">
                        <Box className="w-6 h-6 text-white/10" />
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* Floating Prompt Bar Mock */}
        <motion.div 
          style={{ y: promptY, opacity: promptOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 z-50"
        >
          <div className="bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 flex items-center gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
             <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <Sparkles className="w-4 h-4" />
             </div>
             <div className="flex-1 text-[11px] font-medium text-white/60">
                Architect a high-fidelity Social Feed...
             </div>
             <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                <Send className="w-4 h-4" />
             </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Inspector Panel Mock */}
      <motion.div 
        style={{ x: inspectorX }}
        className="absolute right-0 top-0 bottom-0 w-[280px] bg-[#0a0a0a] border-l border-white/5 p-6 space-y-8 z-50"
      >
        <div className="space-y-4">
           <div className="flex justify-between items-center">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Inspector</h4>
              <Settings className="w-3.5 h-3.5 text-muted-foreground" />
           </div>
           <div className="space-y-2">
              <div className="text-[9px] font-bold text-primary uppercase">Active Element</div>
              <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                 <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center text-primary"><Box className="w-3.5 h-3.5" /></div>
                 <span className="text-[10px] font-bold text-white">PostCardContainer</span>
              </div>
           </div>
        </div>
        
        <div className="space-y-6 pt-6 border-t border-white/5">
           <div className="text-[9px] font-bold text-white/40 uppercase">Layout Tokens</div>
           <div className="space-y-4">
              {[
                { label: 'Padding', value: '24' },
                { label: 'Radius', value: '16' },
                { label: 'Elevation', value: '8' },
              ].map((token, i) => (
                <div key={i} className="space-y-2">
                   <div className="flex justify-between text-[9px] uppercase font-bold text-white/60">
                     <span>{token.label}</span>
                     <span className="text-primary">{token.value}px</span>
                   </div>
                   <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${(Number(token.value) / 40) * 100}%` }} />
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="pt-8 space-y-4">
           <div className="text-[9px] font-bold text-sky-400 uppercase flex items-center gap-2">
              <Database className="w-3 h-3" /> Data Binding
           </div>
           <div className="p-3 rounded-xl bg-sky-500/5 border border-sky-500/10 flex items-center justify-between group cursor-pointer hover:bg-sky-500/10 transition-colors">
              <span className="text-[10px] text-white/80">trending_movies.json</span>
              <Check className="w-3 h-3 text-sky-400" />
           </div>
        </div>
      </motion.div>
    </div>
  );
}
