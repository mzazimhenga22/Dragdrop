
"use client";

import { VFile, DevicePreset } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, MonitorSmartphone } from 'lucide-react';

interface CanvasDesignProps {
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  onDrop: (e: React.DragEvent) => void;
}

export function CanvasDesign({ activeFile, isGenerating, currentDevice, onDrop }: CanvasDesignProps) {
  return (
    <div 
      className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <div 
        className={cn(
          "bg-[#121014] shadow-2xl transition-all duration-500 rounded-[48px] border-[12px] border-[#222] relative overflow-hidden flex flex-col items-center justify-center",
          isGenerating && "opacity-50 grayscale"
        )}
        style={{ width: currentDevice.width, minHeight: currentDevice.height }}
      >
        {/* Notch Mockup */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#222] rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-8 h-1 bg-white/5 rounded-full" />
        </div>
        
        <div className="relative w-full h-full p-8 flex flex-col items-center justify-center text-center gap-6">
          {isGenerating ? (
            <div className="relative">
              <Cpu className="w-16 h-16 text-primary animate-spin" />
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-secondary animate-bounce" />
            </div>
          ) : (
            <div className="space-y-6">
              <MonitorSmartphone className="w-20 h-20 mx-auto text-primary/20" />
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-primary/60">
                  {activeFile?.type === 'screen' ? `Preview: ${activeFile.name}` : (activeFile?.type === 'native' ? 'Native Implementation' : 'Project Logic')}
                </p>
                <p className="text-[10px] text-muted-foreground/60 max-w-[220px]">
                  {activeFile?.type === 'screen' 
                    ? "Gemini is managing the TypeScript logic for this screen. Drop atoms here to modify." 
                    : (activeFile?.type === 'native' ? "This is a native Kotlin/Swift module. Use the 'Code' tab to refine its implementation." : "Open a .tsx screen from the file tree to preview design.")}
                </p>
              </div>
            </div>
          )}
          
          {isGenerating && (
            <p className="text-[10px] font-mono text-primary/80 animate-pulse">
              Synthesizing Project Hierarchy...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
