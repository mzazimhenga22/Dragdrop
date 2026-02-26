
"use client";

import { VFile, DevicePreset } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, MonitorSmartphone, Smartphone, Zap, Layers, Ruler } from 'lucide-react';
import { useState } from 'react';

interface CanvasDesignProps {
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  onDrop: (e: React.DragEvent) => void;
}

export function CanvasDesign({ activeFile, isGenerating, currentDevice, onDrop }: CanvasDesignProps) {
  const [showRulers, setShowRulers] = useState(false);

  return (
    <div 
      className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid transition-all"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      {/* Visual Workspace Controls */}
      <div className="absolute top-8 left-8 flex flex-col gap-2 z-50">
        <button 
          onClick={() => setShowRulers(!showRulers)}
          className={cn("p-2 rounded-lg border transition-all", showRulers ? "bg-primary text-white border-primary" : "bg-black/40 text-muted-foreground border-white/10")}
        >
          <Ruler className="w-4 h-4" />
        </button>
        <button className="p-2 rounded-lg border bg-black/40 text-muted-foreground border-white/10">
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {showRulers && (
        <>
          <div className="absolute top-0 left-0 right-0 h-8 border-b border-primary/20 bg-primary/5 flex items-end px-2 text-[8px] font-mono text-primary/40 select-none">
            0...100...200...300...400...500...600...700...800...900...
          </div>
          <div className="absolute top-0 left-0 bottom-0 w-8 border-r border-primary/20 bg-primary/5 flex flex-col pt-10 px-2 text-[8px] font-mono text-primary/40 select-none">
            0<br/>1<br/>0<br/>0<br/>.<br/>.<br/>2<br/>0<br/>0
          </div>
        </>
      )}

      <div 
        className={cn(
          "bg-[#080808] shadow-[0_0_100px_rgba(0,0,0,0.8)] transition-all duration-700 rounded-[60px] border-[12px] border-[#1a1a1a] relative overflow-hidden flex flex-col items-center justify-center group",
          isGenerating && "opacity-50 grayscale scale-[0.98]"
        )}
        style={{ width: currentDevice.width, minHeight: currentDevice.height }}
      >
        {/* Notch Mockup */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#1a1a1a] rounded-b-3xl z-50 flex items-center justify-center">
          <div className="w-12 h-1.5 bg-white/5 rounded-full" />
        </div>
        
        {/* Mock Live Indicator */}
        <div className="absolute top-2 right-12 z-50 flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
           <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
           <span className="text-[8px] font-black text-white uppercase tracking-widest">Live Prototype</span>
        </div>

        <div className="relative w-full h-full p-10 flex flex-col items-center justify-center text-center gap-8 bg-mesh">
          {isGenerating ? (
            <div className="relative space-y-6">
              <div className="relative flex items-center justify-center">
                <Cpu className="w-20 h-20 text-primary animate-spin" />
                <Sparkles className="absolute -top-4 -right-4 w-10 h-10 text-secondary animate-bounce" />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Synthesizing Hierarchy</p>
                <p className="text-[9px] font-mono text-muted-foreground opacity-40">Mapping components to SDK 55...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="relative">
                <Smartphone className="w-24 h-24 mx-auto text-primary opacity-20" />
                <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary animate-pulse" />
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-white">
                    {activeFile?.type === 'screen' ? activeFile.name : "Studio Canvas"}
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-primary/60">
                    {currentDevice.name} Rendering
                  </p>
                </div>
                
                <p className="text-[10px] text-muted-foreground/60 max-w-[240px] leading-relaxed">
                  {activeFile?.type === 'screen' 
                    ? `Active screen: ${activeFile.path}. Drag components here to integrate them instantly using Gemini's native reasoning.` 
                    : "Select a .tsx file from the project tree to visualize the native mobile layout."}
                </p>
              </div>
              
              {activeFile?.type === 'screen' && (
                <div className="pt-4 flex justify-center gap-4">
                  <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[9px] font-bold uppercase tracking-widest">
                    TSX Ready
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-[9px] font-bold uppercase tracking-widest text-primary">
                    AI Sync Active
                  </div>
                </div>
              )}
            </div>
          )}
          
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full" />
        </div>
      </div>
    </div>
  );
}
