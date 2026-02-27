"use client";

import { VFile, DevicePreset } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, Smartphone, Zap, Layers, Ruler, MousePointer2, User, Home, Search as SearchIcon, Bell, Settings, ArrowLeft, Heart, MessageCircle, Share2, Star, Send, Plus, Layout, Box, Monitor, Play, Info as InfoIcon, Terminal, Activity, Loader2, Signal, Wifi, Battery } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { LiveRenderer } from './live-renderer';

interface CanvasDesignProps {
  files?: VFile[];
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  zoom: number;
  selectedAtomId?: string | null;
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
    
    // Using a more reliable Snack format for embedded previews
    return `https://snack.expo.dev/embedded?code=${encodeURIComponent(activeFile.content)}&platform=android&preview=true&hideEditor=true&theme=dark&dependencies=${encodeURIComponent(depsStr)}`;
  }, [activeFile, files]);

  const previewElements = useMemo(() => {
    if (!activeFile || activeFile.type !== 'screen') return null;
    
    if (previewMode === 'web') return (
      <div 
        className="w-full h-full" 
        onDoubleClick={(e) => {
          // Identify component based on active file name
          const componentName = activeFile.name.replace('.tsx', '');
          onSelectComponent?.(componentName);
        }}
      >
        <LiveRenderer 
          code={activeFile.content} 
          files={files} 
          onSelectAtom={onSelectComponent}
          onError={onError} 
        />
      </div>
    );
    
    if (previewMode === 'android' && snackUrl) {
      return (
        <div className="absolute inset-0 w-full h-full bg-[#050505] z-0 overflow-hidden pointer-events-auto">
          {isAndroidLoading && (
            <div className="absolute inset-0 z-[110] flex flex-col items-center justify-center bg-black/90 backdrop-blur-md gap-4">
               <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                  <Smartphone className="w-12 h-12 text-primary animate-bounce relative z-10" />
               </div>
               <div className="space-y-1 text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Android SDK</p>
                  <p className="text-[8px] font-mono text-muted-foreground animate-pulse">Syncing with Expo backend...</p>
               </div>
            </div>
          )}
          <iframe 
            key={activeFile.id}
            src={snackUrl} 
            className="w-full h-full border-0 absolute inset-0"
            allow="geolocation; camera; microphone; clipboard-read; clipboard-write;"
          />
        </div>
      );
    }

    const content = activeFile.content;
    const elements: React.ReactNode[] = [];

    // Navigation / Root Detection
    const isNavigationRoot = content.includes('NavigationContainer') || content.includes('Navigator') || content.includes('ScreenStack');
    if (isNavigationRoot) {
      elements.push(
        <div key="nav-shell" className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-black/40 backdrop-blur-md m-6 rounded-[2.5rem] border border-white/10 border-dashed">
           <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Monitor className="w-8 h-8 text-primary" />
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white">App Navigation Root</p>
           <p className="text-[9px] text-muted-foreground mt-2 max-w-[180px]">
              This file defines the app's routing structure. Select a specific screen file to see individual layouts.
           </p>
        </div>
      );
      return <div className="w-full h-full flex flex-col pt-10">{elements}</div>;
    }

    // Generic Header
    if (content.includes('Header') || content.includes('header') || content.includes('TopBar')) {
      elements.push(
        <div key="header" className="w-full flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
           <ArrowLeft className="w-5 h-5 opacity-40" />
           <span className="text-[10px] font-black uppercase tracking-widest text-white/80">
             {activeFile.name.replace('.tsx', '').replace('Screen', '')}
           </span>
           <div className="flex gap-4">
              <SearchIcon className="w-4 h-4 opacity-40" />
              <Bell className="w-4 h-4 opacity-40" />
           </div>
        </div>
      );
    }

    // Generic Content Fallback
    if (elements.length === 0 || (content.includes('View') && content.includes('Text'))) {
       const hasButton = content.includes('Button') || content.includes('TouchableOpacity') || content.includes('Pressable');
       const hasImage = content.includes('Image') || content.includes('ImageBackground');
       
       elements.push(
         <div key="generic-content" className="p-8 space-y-8 h-full">
            <div className="space-y-4">
               <div className="h-6 w-3/4 bg-white/60 rounded-full" />
               <div className="space-y-2">
                  <div className="h-2 w-full bg-white/10 rounded-full" />
                  <div className="h-2 w-full bg-white/10 rounded-full" />
                  <div className="h-2 w-2/3 bg-white/10 rounded-full" />
               </div>
            </div>
            {hasImage && <div className="w-full aspect-video rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center"><Layers className="w-8 h-8 text-white/10" /></div>}
            {hasButton && <div className="w-full h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20"><div className="h-2 w-24 bg-white/40 rounded-full" /></div>}
         </div>
       );
    }

    return (
      <div className="w-full h-full flex flex-col pt-10">
        {elements}
      </div>
    );
  }, [activeFile, previewMode, snackUrl, isAndroidLoading]);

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
      {/* Visual Workspace Controls */}
      <div className="absolute top-8 left-8 flex flex-col gap-2 z-[150]">
        <button 
          onClick={() => setPreviewMode(prev => prev === 'android' ? 'web' : 'android')}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl group relative", previewMode === 'android' ? "bg-green-500 text-white border-green-500" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
          title="Toggle Native Android SDK (Expo Snack)"
        >
          <Smartphone className={cn("w-4 h-4", previewMode === 'android' && "animate-pulse")} />
          {previewMode === 'android' && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-black" />}
        </button>
        <button 
          onClick={() => setPreviewMode(prev => prev === 'web' ? 'design' : 'web')}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl group relative", previewMode === 'web' ? "bg-primary text-white border-primary" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
          title="Toggle React Native Web SDK"
        >
          <Activity className="w-4 h-4" />
          {previewMode === 'web' && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-black" />}
        </button>
        <button 
          onClick={() => setShowRulers(!showRulers)}
          className={cn("p-2.5 rounded-xl border transition-all shadow-xl", showRulers ? "bg-primary text-white border-primary" : "bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md")}
        >
          <Ruler className="w-4 h-4" />
        </button>
        <button className="p-2.5 rounded-xl border bg-black/60 text-muted-foreground border-white/10 backdrop-blur-md shadow-xl transition-opacity hover:opacity-80">
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {showRulers && (
        <>
          <div className="fixed top-26 left-0 right-0 h-6 border-b border-primary/20 bg-primary/5 flex items-end px-2 text-[8px] font-mono text-primary/40 select-none z-40 pointer-events-none">
            0...100...200...300...400...500...600...700...800...900...1000...1100...1200
          </div>
          <div className="fixed top-0 left-0 bottom-0 w-6 border-r border-primary/20 bg-primary/5 flex flex-col pt-32 px-1 text-[8px] font-mono text-primary/40 select-none z-40 pointer-events-none">
            0<br/>.<br/>.<br/>1<br/>0<br/>0<br/>.<br/>.<br/>2<br/>0<br/>0<br/>.<br/>.<br/>3<br/>0<br/>0
          </div>
        </>
      )}

      <div 
        className={cn(
          "bg-[#080808] shadow-[0_0_100px_rgba(0,0,0,0.8)] transition-[width,height,border-radius,opacity,transform,border-color] duration-500 border-[14px] border-[#1a1a1a] relative overflow-hidden flex flex-col group will-change-transform transform-gpu",
          isGenerating && "opacity-50 grayscale scale-[0.98]",
          isDraggingOver && "border-primary/50 shadow-[0_0_60px_rgba(213,74,247,0.15)]"
        )}
        style={{ 
          width: currentDevice.width, 
          minHeight: currentDevice.height,
          borderRadius: currentDevice.cornerRadius,
          transform: `scale(${zoom})`,
          transformOrigin: 'top center'
        }}
      >
        {/* Mock Android Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-10 z-[120] flex items-center justify-between px-8 pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity">
           <span className="text-[10px] font-bold text-white">9:41</span>
           <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3 text-white" />
              <Wifi className="w-3 h-3 text-white" />
              <Battery className="w-3 h-3 text-white rotate-90" />
           </div>
        </div>

        {/* Dynamic Notch Mockup - Elevated to z-150 to stay on top of EVERYTHING */}
        {currentDevice.notchType !== 'none' && (
          <div className={cn(
            "absolute top-0 left-1/2 -translate-x-1/2 z-[150] flex items-center justify-center bg-[#1a1a1a] pointer-events-none",
            currentDevice.notchType === 'island' && "w-32 h-8 top-3 rounded-full",
            currentDevice.notchType === 'notch' && "w-44 h-9 rounded-b-[28px]",
            currentDevice.notchType === 'punch' && "w-4 h-4 top-4 rounded-full"
          )}>
            {currentDevice.notchType === 'island' && (
              <div className="flex items-center gap-2">
                <div className="w-10 h-1 bg-white/10 rounded-full" />
                <div className="w-2 h-2 bg-white/20 rounded-full" />
              </div>
            )}
            {currentDevice.notchType === 'notch' && (
              <div className="w-14 h-1.5 bg-white/5 rounded-full" />
            )}
            {currentDevice.notchType === 'punch' && (
              <div className="w-1.5 h-1.5 bg-black rounded-full border border-white/5" />
            )}
          </div>
        )}
        
        {/* Mock Live Indicator */}
        <div className={cn(
          "absolute right-12 z-[150] flex items-center gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none",
          currentDevice.notchType === 'punch' ? "top-4" : "top-3"
        )}>
           <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", previewMode === 'android' ? 'bg-green-400' : previewMode === 'web' ? "bg-primary" : "bg-red-500")} />
           <span className="text-[8px] font-black text-white uppercase tracking-widest">{previewMode === 'android' ? 'Android SDK' : previewMode === 'web' ? 'Web SDK' : 'Static'}</span>
        </div>

        <div className="relative w-full h-full flex flex-col bg-mesh overflow-hidden transform-gpu pointer-events-auto">
          {isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 p-12 text-center">
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-primary/10 blur-[40px] animate-pulse pointer-events-none" />
                <Cpu className="w-24 h-24 text-primary animate-spin relative z-10" />
                <Sparkles className="absolute -top-4 -right-4 w-12 h-12 text-secondary animate-bounce" />
              </div>
              <div className="space-y-2 relative z-10">
                <p className="text-xs font-black uppercase tracking-[0.4em] text-primary">Forging Architecture</p>
                <div className="flex items-center gap-2 justify-center">
                   <div className="h-1 w-24 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full w-1/2 bg-primary animate-[shimmer_2s_infinite]" />
                   </div>
                </div>
                <p className="text-[9px] font-mono text-muted-foreground/60">Optimizing AST for React Native...</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full">
              {activeFile?.type === 'screen' ? (
                previewElements
              ) : (
                <div className="flex-1 flex flex-col p-6 gap-8">
                  <div className="flex items-center justify-between opacity-20">
                    <div className="w-8 h-8 rounded-full bg-white/10" />
                    <div className="w-24 h-4 bg-white/10 rounded-full" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                  
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
                    <div className="relative group/empty">
                       <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                       <div className="w-20 h-20 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center relative z-10">
                          <Plus className="w-8 h-8 text-primary/40 group-hover:text-primary transition-colors" />
                       </div>
                    </div>
                    
                    <div className="space-y-2 relative z-10">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Ready for Forge</p>
                      <p className="text-[9px] font-mono leading-relaxed max-w-[180px] text-muted-foreground/40 mx-auto">
                         Drag layout atoms here or use AI to generate a new screen.
                      </p>
                    </div>
                  </div>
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
