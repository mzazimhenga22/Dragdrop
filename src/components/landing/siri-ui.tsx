
"use client";

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function SiriUI({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full max-w-xl mx-auto h-[450px] flex items-center justify-center overflow-visible", className)}>
      {/* 1. Background Petal Geometry (The Spirograph effect) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none scale-125">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-64 h-64 border-[1.5px] border-white/10 rounded-full"
            style={{
              borderColor: i % 2 === 0 ? 'hsla(330, 100%, 50%, 0.3)' : 'hsla(220, 100%, 50%, 0.3)',
              transform: `rotate(${i * 45}deg) translateX(60px)`,
            }}
            animate={{
              rotate: [i * 45, i * 45 + 360],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 30 + i * 2,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* 2. Global Ambient Glow */}
      <div className="absolute w-[500px] h-[500px] bg-primary/10 blur-[140px] rounded-full pointer-events-none" />

      {/* 3. The Glass Orb Container */}
      <div className="relative w-72 h-72 rounded-full flex items-center justify-center z-20">
        {/* Glass Surface */}
        <div className="absolute inset-0 rounded-full border border-white/20 bg-white/5 backdrop-blur-3xl shadow-[inset_0_0_40px_rgba(255,255,255,0.1),0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden">
          {/* Surface Reflection */}
          <div className="absolute top-[-10%] left-[-10%] w-full h-full bg-gradient-to-br from-white/20 to-transparent rounded-full opacity-30" />
          
          {/* INTERNAL AURORA RIBBONS */}
          <div className="absolute inset-0 flex items-center justify-center scale-150">
            {/* Pink Ribbon */}
            <motion.div
              className="absolute w-40 h-24 bg-pink-500 rounded-full blur-[40px] mix-blend-plus-lighter opacity-60"
              animate={{
                rotate: [0, 180, 360],
                scale: [1, 1.4, 0.8, 1],
                x: [-20, 30, -10],
                y: [10, -20, 10]
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            />
            
            {/* Cyan Ribbon */}
            <motion.div
              className="absolute w-48 h-32 bg-cyan-400 rounded-full blur-[45px] mix-blend-plus-lighter opacity-50"
              animate={{
                rotate: [360, 180, 0],
                scale: [1.2, 0.9, 1.3, 1.2],
                x: [30, -40, 20],
                y: [-20, 10, -20]
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Purple Ribbon */}
            <motion.div
              className="absolute w-36 h-40 bg-purple-600 rounded-full blur-[35px] mix-blend-plus-lighter opacity-40"
              animate={{
                rotate: [90, 270, 90],
                scale: [0.8, 1.2, 0.9],
                x: [-10, 20, -30],
                y: [-30, 20, -10]
              }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* 4. The Core Brilliance (The White Center) */}
          <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
            {/* Primary Flare */}
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-16 h-16 bg-white blur-[20px] rounded-full"
            />
            {/* Inner Core */}
            <div className="absolute w-8 h-8 bg-white blur-[5px] rounded-full shadow-[0_0_30px_white]" />
          </div>
        </div>

        {/* Outer Ring Shadow/Glow */}
        <div className="absolute -inset-4 border-[0.5px] border-white/5 rounded-full z-10 opacity-50" />
      </div>

      {/* 5. Frequency Pulsars (Subtle footer) */}
      <div className="absolute -bottom-12 flex items-center gap-1.5 opacity-40">
        {[0.4, 0.7, 0.5, 0.9, 0.3].map((speed, idx) => (
          <motion.div 
            key={idx}
            animate={{ height: ['4px', '20px', '8px', '24px', '4px'] }}
            transition={{ duration: 1.5 + speed, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 bg-white rounded-full"
          />
        ))}
      </div>
    </div>
  );
}
