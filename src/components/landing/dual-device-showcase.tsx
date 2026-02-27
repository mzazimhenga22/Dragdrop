"use client";

import { motion, useTransform, MotionValue } from 'framer-motion';
import { Box, Check, Smartphone } from 'lucide-react';

interface DualDeviceShowcaseProps {
  progress: MotionValue<number>;
}

export function DualDeviceShowcase({ progress }: DualDeviceShowcaseProps) {
  const iphoneX = useTransform(progress, [0.15, 0.35], [-400, 0]);
  const androidX = useTransform(progress, [0.15, 0.35], [400, 0]);
  const iphoneOpacity = useTransform(progress, [0.15, 0.25], [0, 1]);
  const androidOpacity = useTransform(progress, [0.15, 0.25], [0, 1]);
  const iphoneRotate = useTransform(progress, [0.15, 0.4], [-15, 0]);
  const androidRotate = useTransform(progress, [0.15, 0.4], [15, 0]);

  return (
    <div className="relative flex items-center justify-center gap-12 w-full max-w-6xl h-full">
      {/* iPhone Mock */}
      <motion.div 
        style={{ x: iphoneX, opacity: iphoneOpacity, rotateY: iphoneRotate }}
        className="relative z-20 w-[300px] h-[600px] rounded-[3.5rem] border-[12px] border-[#1a1a1a] bg-black shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col group"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-[#1a1a1a] rounded-b-3xl z-50 flex items-center justify-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
          <div className="w-8 h-1 bg-white/10 rounded-full" />
        </div>
        <div className="flex-1 bg-gradient-to-b from-primary/20 to-black p-8 flex flex-col">
          <div className="mt-12 space-y-6">
            <h4 className="text-4xl font-black uppercase text-white tracking-tighter">iOS <br /><span className="text-primary">Native</span></h4>
            <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">Swift UI Core <br /> 60FPS Animations</p>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 w-full bg-white/5 rounded-2xl border border-white/10 flex items-center px-4 gap-3">
                   <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center text-primary"><Check className="w-3 h-3" /></div>
                   <div className="h-2 w-24 bg-white/10 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/20 rounded-full" />
      </motion.div>

      {/* Android Mock */}
      <motion.div 
        style={{ x: androidX, opacity: androidOpacity, rotateY: androidRotate }}
        className="relative z-10 w-[300px] h-[600px] rounded-[1.5rem] border-[12px] border-[#121212] bg-[#050505] shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
      >
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#121212] rounded-full z-50" />
        <div className="flex-1 bg-gradient-to-b from-secondary/20 to-black p-8 flex flex-col">
           <div className="mt-12 space-y-6">
            <h4 className="text-4xl font-black uppercase text-white tracking-tighter">Android <br /><span className="text-secondary">Forge</span></h4>
            <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">Kotlin Engine <br /> Material 3 Ready</p>
            <div className="grid grid-cols-2 gap-3 pt-4">
               {[1, 2, 3, 4].map(i => (
                 <div key={i} className="aspect-square bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center">
                    <Box className="w-6 h-6 text-secondary/40" />
                 </div>
               ))}
            </div>
          </div>
        </div>
        <div className="flex justify-around items-center h-16 border-t border-white/5 bg-black/40">
           <div className="w-2 h-2 rounded-full bg-white/10" />
           <div className="w-4 h-4 rounded-md border-2 border-white/10" />
           <div className="w-2 h-4 rounded-sm border-2 border-white/10" />
        </div>
      </motion.div>

      {/* Connection Lines Visual */}
      <motion.div 
        style={{ opacity: useTransform(progress, [0.3, 0.4], [0, 0.4]) }}
        className="absolute inset-0 pointer-events-none z-0"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-[600px] bg-gradient-to-b from-transparent via-secondary to-transparent" />
      </motion.div>
    </div>
  );
}
