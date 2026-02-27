
"use client";

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function SiriUI({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full max-w-lg mx-auto h-48 flex items-center justify-center", className)}>
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-primary/10 blur-[120px] rounded-full" />
      
      <div className="relative w-full h-full flex items-center justify-center overflow-visible">
        {/* Layered blobs - Organic Motion */}
        {[
          { color: 'bg-blue-500', size: 'w-40 h-40', delay: 0, rotate: 0, duration: 12 },
          { color: 'bg-purple-600', size: 'w-48 h-32', delay: 1, rotate: 90, duration: 15 },
          { color: 'bg-pink-500', size: 'w-32 h-48', delay: 2, rotate: 180, duration: 18 },
          { color: 'bg-cyan-400', size: 'w-44 h-36', delay: 3, rotate: 270, duration: 14 },
        ].map((blob, i) => (
          <motion.div
            key={i}
            className={cn(
              "absolute rounded-[40%_60%_70%_30%_/_40%_50%_60%_50%] blur-[45px] opacity-40 mix-blend-screen",
              blob.color,
              blob.size
            )}
            animate={{
              rotate: [blob.rotate, blob.rotate + 360],
              scale: [1, 1.3, 0.8, 1.2, 1],
              borderRadius: [
                "40% 60% 70% 30% / 40% 50% 60% 50%",
                "60% 40% 30% 70% / 50% 60% 40% 50%",
                "40% 60% 70% 30% / 40% 50% 60% 50%",
              ]
            }}
            transition={{
              duration: blob.duration,
              repeat: Infinity,
              ease: "linear",
              delay: blob.delay
            }}
          />
        ))}

        {/* Inner white depth glow */}
        <motion.div 
          animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-24 h-24 bg-white blur-[35px] rounded-full z-10"
        />
        
        {/* Glass Core with Pulse */}
        <div className="z-20 w-20 h-20 rounded-full border border-white/20 bg-white/5 backdrop-blur-xl flex items-center justify-center shadow-[inset_0_0_20px_rgba(255,255,255,0.1)] overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-30" />
           
           {/* Frequency Visualizer Bars */}
           <div className="flex items-center gap-1">
             {[0.4, 0.7, 0.5].map((speed, idx) => (
               <motion.div 
                 key={idx}
                 animate={{ height: ['15%', '60%', '30%', '80%', '15%'] }}
                 transition={{ duration: 1.5 + speed, repeat: Infinity, ease: "easeInOut" }}
                 className="w-1.5 bg-white/60 rounded-full shadow-[0_0_15px_white]"
               />
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
