
"use client";

import { VFile, DevicePreset } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, Smartphone, Activity, Signal, Wifi, Battery, Plus, Monitor, Layers, Ruler, Box, ArrowLeft, Search as SearchIcon, Bell } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { LiveRenderer } from './live-renderer';

interface CanvasDesignProps {
  files?: VFile[];
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  zoom: number;
  onDrop: (e: React.DragEvent) => void;
  onSelectComponent?: (name: string) => void;
  onError?: (error: string) => void;
}

export function CanvasDesign({ files = [], activeFile, isGenerating, currentDevice, zoom, onDrop, onSelectComponent, onError }: CanvasDesignProps) {
  const [showRulers, setShowRulers] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [previewMode, setPreviewMode] = useState<'design' | 'web' | 'android'>('web');
  const [isAndroidLoading, setIsAndroidLoading] = useState(false);

  useEffect(() => {
    if (previewMode === 'android') {
      setIsAndroidLoading(true);
      const timer = setTimeout(() => setIsAndroidLoading(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [activeFile?.id, previewMode]);

  const snackUrl = useMemo(() => {
    if (!activeFile) return null;
    const pkgFile = files.find(f => f.name === 'package.json');
    let depsStr = 'react-native-safe-area-context,expo-status-bar,@react-navigation/native,@react-navigation/stack,lucide-react-native';
    
    if (pkgFile) {
      try {
        const pkg = JSON.parse(pkgFile.content);
        if (pkg.dependencies) {
           depsStr = Object.keys(pkg.dependencies).filter(d => !['react', 'react-native', 'expo'].includes(d)).join(',');
        }
      } catch (e) {}
    }
    return `https://snack.expo.dev/embedded?code=${encodeURIComponent(activeFile.content)}&platform=android&preview=true&hideEditor=true&theme=dark&dependencies=${encodeURIComponent(depsStr)}`;
  }, [activeFile, files]);

  // Determine if the current file is renderable or if we should fallback to App.tsx
  const renderableFile = useMemo(() => {
    if (activeFile?.name === 'App.tsx' || activeFile?.type === 'screen') return activeFile;
    return files.find(f => f.name === 'App.tsx');
  }, [activeFile, files]);

  return (
    <div 
      className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid transition-all scrollbar-hide will-change-scroll"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => {
        setIsDraggingOver(false);
        onDrop(e);
      }}
    >
      {/* Workspace Controls */}
      <div className="absolute top-8 left-8 flex flex-col gap-2 z-[150]">
        <button 
          onClick={() => setPreviewMode(prev => prev === 'android' ? 'web' : 'android')}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl group relative", previewMode === 'android' ? "bg-green-500 text-white border-green-500" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
        >
          <Smartphone className={cn("w-4 h-4", previewMode === 'android' && "animate-pulse")} />
        </button>
        <button 
          onClick={() => setPreviewMode(prev => prev === 'web' ? 'design' : 'web')}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl group relative", previewMode === 'web' ? "bg-primary text-white border-primary" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
        >
          <Activity className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setShowRulers(!showRulers)}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl", showRulers ? "bg-primary text-white border-primary" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
        >
          <Ruler className="w-4 h-4" />
        </button>
      </div>

      <div 
        className={cn(
          "bg-[#080808] shadow-[0_0_100px_rgba(0,0,0,0.8)] transition-all duration-500 border-[14px] border-[#1a1a1a] relative overflow-hidden flex flex-col group will-change-transform transform-gpu",
          isGenerating && "opacity-50 grayscale scale-[0.98]",
          isDraggingOver && "border-primary/50"
        )}
        style={{ 
          width: currentDevice.width, 
          minHeight: currentDevice.height,
          borderRadius: currentDevice.cornerRadius,
          transform: `scale(${zoom})`,
          transformOrigin: 'top center'
        }}
      >
        {/* Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-10 z-[120] flex items-center justify-between px-8 pointer-events-none opacity-60">
           <span className="text-[10px] font-bold text-white">9:41</span>
           <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3 text-white" />
              <Wifi className="w-3 h-3 text-white" />
              <Battery className="w-3 h-3 text-white rotate-90" />
           </div>
        </div>

        {/* Dynamic Notch */}
        {currentDevice.notchType !== 'none' && (
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 z-[150] flex items-center justify-center bg-[#1a1a1a] pointer-events-none",
            currentDevice.notchType === 'island' && "w-32 h-8 top-3 rounded-full",
            currentDevice.notchType === 'notch' && "w-44 h-9 rounded-b-[28px]",
            currentDevice.notchType === 'punch' && "w-4 h-4 top-4 rounded-full"
          )}>
            <div className="w-10 h-1 bg-white/10 rounded-full" />
          </div>
        )}
        
        <div className="relative w-full h-full flex flex-col bg-mesh overflow-hidden transform-gpu pointer-events-auto">
          {isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 p-12 text-center">
              <Cpu className="w-24 h-24 text-primary animate-spin relative z-10" />
              <div className="space-y-2 relative z-10">
                <p className="text-xs font-black uppercase tracking-[0.4em] text-primary">Forging Native Bridge</p>
                <p className="text-[9px] font-mono text-muted-foreground/60">Optimizing logic for Hermes...</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full">
              {renderableFile ? (
                previewMode === 'web' ? (
                  <LiveRenderer code={renderableFile.content} files={files} onError={onError} />
                ) : previewMode === 'android' ? (
                  <iframe src={snackUrl!} className="w-full h-full border-0" />
                ) : (
                  <div className="p-8"><p className="text-white">Design Mode</p></div>
                )
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-4">
                  <Monitor className="w-12 h-12 text-white/10" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">App Entry (App.tsx) not found</p>
                </div>
              )}
            </div>
          )}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full z-[150] pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
