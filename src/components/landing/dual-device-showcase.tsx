
"use client";

import { motion, useTransform, MotionValue } from 'framer-motion';
import { Box, Check, Smartphone, Zap, Code2, Globe, Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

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
      {/* iPhone Mock - SOCIAL FEED BLUEPRINT */}
      <motion.div 
        style={{ x: iphoneX, opacity: iphoneOpacity, rotateY: iphoneRotate }}
        className="relative z-20 w-[320px] h-[640px] rounded-[3.8rem] border-[14px] border-[#1a1a1a] bg-black shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col group ring-1 ring-white/5"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-[#1a1a1a] rounded-b-3xl z-50 flex items-center justify-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
          <div className="w-8 h-1.5 bg-white/10 rounded-full" />
        </div>
        
        <div className="flex-1 bg-black p-6 flex flex-col gap-6 overflow-hidden">
          {/* Header */}
          <div className="mt-8 flex items-center justify-between">
             <h4 className="text-2xl font-black text-white tracking-tighter uppercase">Activity</h4>
             <Zap className="text-primary w-5 h-5 fill-primary" />
          </div>

          {/* Stories */}
          <div className="flex gap-4">
             {[1, 2, 3, 4].map(i => (
               <div key={i} className="w-14 h-14 rounded-full border-2 border-primary p-0.5 shrink-0">
                  <div className="w-full h-full rounded-full bg-white/10" />
               </div>
             ))}
          </div>

          {/* Post Card */}
          <div className="space-y-4 rounded-[2rem] bg-white/5 border border-white/10 p-4">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10" />
                <div className="space-y-1">
                  <div className="h-2.5 w-24 bg-white/20 rounded-full" />
                  <div className="h-2 w-16 bg-white/10 rounded-full" />
                </div>
                <MoreHorizontal className="ml-auto w-4 h-4 text-white/20" />
             </div>
             <div className="aspect-square bg-white/5 rounded-[1.5rem] border border-white/5 overflow-hidden relative">
                <div className="absolute inset-0 bg-mesh opacity-20" />
             </div>
             <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-4">
                   <Heart className="w-5 h-5 text-primary fill-primary" />
                   <MessageCircle className="w-5 h-5 text-white/40" />
                   <Share2 className="w-5 h-5 text-white/40" />
                </div>
                <div className="h-2 w-12 bg-white/10 rounded-full" />
             </div>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-36 h-1.5 bg-white/20 rounded-full z-50" />
      </motion.div>

      {/* Android Mock - E-COMMERCE BLUEPRINT */}
      <motion.div 
        style={{ x: androidX, opacity: androidOpacity, rotateY: androidRotate }}
        className="relative z-10 w-[320px] h-[640px] rounded-[1.8rem] border-[14px] border-[#121212] bg-[#050505] shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col ring-1 ring-white/5"
      >
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#121212] rounded-full z-50" />
        
        <div className="flex-1 bg-black p-6 flex flex-col gap-6">
           {/* Header */}
           <div className="mt-6 flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center"><Box className="w-5 h-5 text-secondary" /></div>
              <div className="flex gap-2">
                 <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40"><Smartphone className="w-5 h-5" /></div>
              </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">Spring <br /><span className="text-secondary">Collection</span></h4>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                 {['New', 'Shoes', 'Shirts', 'Sale'].map((tag, i) => (
                   <div key={i} className={cn("px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border", i === 0 ? "bg-secondary text-secondary-foreground border-secondary" : "bg-white/5 text-white/40 border-white/10")}>
                      {tag}
                   </div>
                 ))}
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-[4/5] bg-white/5 rounded-2xl border border-white/10 p-3 flex flex-col gap-3">
                   <div className="flex-1 bg-white/5 rounded-xl border border-white/5 relative overflow-hidden">
                      <div className="absolute inset-0 bg-mesh opacity-10" />
                   </div>
                   <div className="space-y-1.5">
                      <div className="h-2 w-16 bg-white/20 rounded-full" />
                      <div className="h-1.5 w-10 bg-secondary/40 rounded-full" />
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="flex justify-around items-center h-16 border-t border-white/5 bg-black/60">
           <div className="w-2 h-2 rounded-full bg-white/10" />
           <div className="w-4 h-4 rounded-md border-2 border-white/10" />
           <div className="w-2.5 h-4 rounded-sm border-2 border-white/10" />
        </div>
      </motion.div>

      {/* Connection Lines Visual */}
      <motion.div 
        style={{ opacity: useTransform(progress, [0.3, 0.4], [0, 0.4]) }}
        className="absolute inset-0 pointer-events-none z-0"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-[700px] bg-gradient-to-b from-transparent via-secondary/40 to-transparent" />
      </motion.div>
    </div>
  );
}
