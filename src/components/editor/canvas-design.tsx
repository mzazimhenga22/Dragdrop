
"use client";

import { VFile, DevicePreset, ProjectTheme } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, Smartphone, Activity, Signal, Wifi, Battery, Plus, Monitor, Layers, Ruler, Box, ArrowLeft, Search as SearchIcon, Bell, Trash2, Edit3, X } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { LiveRenderer } from './live-renderer';
import { Button } from '@/components/ui/button';

interface CanvasDesignProps {
  files?: VFile[];
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  zoom: number;
  onDrop: (e: React.DragEvent, spatialHint?: string) => void;
  onSelectComponent?: (name: string) => void;
  onRefine?: (instruction: string) => void;
  onDelete?: () => void;
  onError?: (error: string) => void;
  theme: ProjectTheme;
}

export function CanvasDesign({ files = [], activeFile, isGenerating, currentDevice, zoom, onDrop, onSelectComponent, onRefine, onDelete, onError, theme }: CanvasDesignProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [selectedElement, setSelectedElement] = useState<{ name: string, rect: DOMRect | null } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    let verticalHint = y < 0.25 ? "at the top" : y > 0.75 ? "at the bottom" : "in the center";
    let horizontalHint = x < 0.33 ? "on the left" : x > 0.66 ? "on the right" : "centered horizontally";
    
    const spatialHint = `${verticalHint} ${horizontalHint}`;
    onDrop(e, spatialHint);
  };

  const handleElementSelect = (name: string, rect: DOMRect) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    
    // Normalize rect to container relative coordinates
    const normalizedRect = {
      ...rect,
      left: (rect.left - containerRect.left) / zoom,
      top: (rect.top - containerRect.top) / zoom,
      width: rect.width / zoom,
      height: rect.height / zoom
    } as DOMRect;

    setSelectedElement({ name, rect: normalizedRect });
    if (onSelectComponent) onSelectComponent(name);
  };

  const clearSelection = () => setSelectedElement(null);

  // Clear selection if file changes
  useEffect(() => {
    setSelectedElement(null);
  }, [activeFile?.id]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 relative overflow-auto p-12 flex justify-center items-start bg-[#020202] canvas-grid transition-all scrollbar-hide will-change-scroll"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={handleDrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) clearSelection();
      }}
    >
      <div 
        className={cn(
          "transition-all duration-500 border-[14px] border-[#1a1a1a] relative overflow-hidden flex flex-col group will-change-transform transform-gpu shadow-[0_0_100px_rgba(0,0,0,0.8)]",
          isGenerating && "opacity-50 grayscale scale-[0.98]",
          isDraggingOver && "border-primary/50"
        )}
        style={{ 
          width: currentDevice.width, 
          minHeight: currentDevice.height,
          borderRadius: currentDevice.cornerRadius,
          transform: `scale(${zoom})`,
          transformOrigin: 'top center',
          backgroundColor: theme.background
        }}
      >
        {/* Status Bar Overlays */}
        <div className="absolute top-0 left-0 right-0 h-10 z-[120] flex items-center justify-between px-8 pointer-events-none opacity-60">
           <span className={cn("text-[10px] font-bold", theme.background === '#ffffff' ? 'text-black' : 'text-white')}>9:41</span>
           <div className="flex items-center gap-1.5">
              <Signal className={cn("w-3 h-3", theme.background === '#ffffff' ? 'text-black' : 'text-white')} />
              <Wifi className={cn("w-3 h-3", theme.background === '#ffffff' ? 'text-black' : 'text-white')} />
              <Battery className={cn("w-3 h-3 rotate-90", theme.background === '#ffffff' ? 'text-black' : 'text-white')} />
           </div>
        </div>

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
        
        <div className="relative w-full h-full flex flex-col overflow-hidden transform-gpu pointer-events-auto" style={{ backgroundColor: theme.background }}>
          {isGenerating ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 p-12 text-center bg-black">
              <Cpu className="w-24 h-24 text-primary animate-spin relative z-10" />
              <div className="space-y-2 relative z-10">
                <p className="text-xs font-black uppercase tracking-[0.4em] text-primary">Forging Native Bridge</p>
                <p className="text-[9px] font-mono text-muted-foreground/60">Optimizing logic for Hermes...</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full relative">
              {activeFile ? (
                <LiveRenderer 
                  code={activeFile.content} 
                  files={files} 
                  onError={onError} 
                  onElementClick={handleElementSelect}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-4 bg-black">
                  <Monitor className="w-12 h-12 text-white/10" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Select a screen to preview</p>
                </div>
              )}

              {/* Visual Selection Outline */}
              {selectedElement && selectedElement.rect && (
                <div 
                  className="selected-element-outline"
                  style={{
                    left: selectedElement.rect.left,
                    top: selectedElement.rect.top,
                    width: selectedElement.rect.width,
                    height: selectedElement.rect.height,
                  }}
                >
                  {/* Selection Toolbar */}
                  <div className="absolute -top-10 left-0 right-0 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-1 bg-primary px-3 py-1.5 rounded-lg shadow-xl ring-1 ring-white/20">
                      <span className="text-[9px] font-black uppercase text-white tracking-widest mr-2">{selectedElement.name}</span>
                      <button 
                        onClick={() => onRefine?.(`Refine the selected ${selectedElement.name} component.`)}
                        className="p-1 hover:bg-white/20 rounded transition-colors text-white"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button 
                        onClick={onDelete}
                        className="p-1 hover:bg-red-500/40 rounded transition-colors text-white"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <button 
                      onClick={clearSelection}
                      className="w-6 h-6 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
