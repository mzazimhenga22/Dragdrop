
"use client";

import { VFile, DevicePreset, ProjectTheme, DEVICE_PRESETS } from '@/app/editor/types';
import { cn } from '@/lib/utils';
import { Cpu, Sparkles, Smartphone, Activity, Signal, Wifi, Battery, Plus, Monitor, Layers, Ruler, Box, ArrowLeft, Search as SearchIcon, Bell, Trash2, Edit3, X, GripHorizontal } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { LiveRenderer } from './live-renderer';
import { Button } from '@/components/ui/button';

interface CanvasDesignProps {
  files?: VFile[];
  activeFile: VFile | undefined;
  isGenerating: boolean;
  currentDevice: DevicePreset;
  isMultiView?: boolean;
  zoom: number;
  onDrop: (e: React.DragEvent, spatialHint?: string) => void;
  onSelectComponent?: (name: string, rect: DOMRect) => void;
  onRefine?: (instruction: string) => void;
  onDelete?: () => void;
  onError?: (error: string) => void;
  theme: ProjectTheme;
  selectedComponentName?: string;
}

export function CanvasDesign({ files = [], activeFile, isGenerating, currentDevice, isMultiView, zoom, onDrop, onSelectComponent, onRefine, onDelete, onError, theme, selectedComponentName }: CanvasDesignProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [selectedElement, setSelectedElement] = useState<{ name: string, rect: DOMRect | null, viewId?: string, text?: string } | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [isEditingText, setIsEditingText] = useState(false);
  const [tempText, setTempText] = useState("");
  const [resizeStart, setResizeStart] = useState({ y: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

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

  const handleElementSelect = (name: string, rect: DOMRect, viewId: string = 'main', text?: string) => {
    if (!canvasRef.current || isResizing) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    
    // Normalize rect to canvas relative coordinates
    const normalizedRect = {
      left: (rect.left - canvasRect.left) / zoom,
      top: (rect.top - canvasRect.top) / zoom,
      width: rect.width / zoom,
      height: rect.height / zoom
    } as any;

    setSelectedElement({ name, rect: normalizedRect, viewId, text });
    if (onSelectComponent) onSelectComponent(name, rect);
  };

  // Sync external selection (from widget tree)
  useEffect(() => {
    if (selectedComponentName && canvasRef.current) {
      // Small delay to ensure LiveRenderer has finished rendering
      const timer = setTimeout(() => {
        const element = canvasRef.current?.querySelector(`[data-component="${selectedComponentName}"]`);
        if (element) {
          handleElementSelect(selectedComponentName, element.getBoundingClientRect());
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [selectedComponentName, zoom, activeFile?.content]);

  const clearSelection = () => {
    if (!isResizing && !isEditingText) setSelectedElement(null);
  };

  const handleTextEditSubmit = () => {
    if (selectedElement && tempText !== selectedElement.text) {
      onRefine?.(`Update the text content of the selected component from "${selectedElement.text}" to "${tempText}".`);
    }
    setIsEditingText(false);
  };

  // Resize Logic
  const startResizing = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedElement || !selectedElement.rect) return;
    setIsResizing(true);
    setResizeStart({ y: e.clientY, height: selectedElement.rect.height });
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!selectedElement || !selectedElement.rect) return;
      const deltaY = (e.clientY - resizeStart.y) / zoom;
      const newHeight = Math.max(20, resizeStart.height + deltaY);
      
      setSelectedElement({
        ...selectedElement,
        rect: {
          ...selectedElement.rect,
          height: newHeight
        } as DOMRect
      });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      if (selectedElement && selectedElement.rect) {
        onRefine?.(`Resize the selected ${selectedElement.name} component to height: ${Math.round(selectedElement.rect.height)}px.`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeStart, selectedElement, zoom, onRefine]);

  // Clear selection if file changes
  useEffect(() => {
    setSelectedElement(null);
    setIsEditingText(false);
  }, [activeFile?.id]);

  const devicesToRender = isMultiView 
    ? [currentDevice, DEVICE_PRESETS.find(d => d.id === 'ipad-mini') || DEVICE_PRESETS[3]] 
    : [currentDevice];

  return (
    <div 
      ref={containerRef}
      className="flex-1 relative overflow-auto p-12 flex justify-center items-start gap-12 bg-[#020202] canvas-grid transition-all scrollbar-hide will-change-scroll"
      onClick={(e) => {
        if (e.target === e.currentTarget) clearSelection();
      }}
    >
      {devicesToRender.map((device, idx) => {
        const viewId = `view-${idx}`;
        return (
          <div key={viewId} className="flex flex-col items-center gap-4">
            <div 
              className={cn(
                "transition-all duration-500 border-[14px] border-[#1a1a1a] relative overflow-hidden flex flex-col group will-change-transform transform-gpu shadow-[0_0_100px_rgba(0,0,0,0.8)]",
                isGenerating && "opacity-50 grayscale scale-[0.98]",
                isDraggingOver && "border-primary/50"
              )}
              style={{ 
                width: device.width, 
                height: device.height,
                borderRadius: device.cornerRadius,
                transform: `scale(${zoom})`,
                transformOrigin: 'top center',
                backgroundColor: theme.background
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={handleDrop}
            >
              {/* Status Bar Overlays */}
              <div className="absolute top-0 left-0 right-0 h-10 z-[120] flex items-center justify-between px-8 pointer-events-none opacity-60">
                 <span className={cn("text-[10px] font-bold text-white")}>9:41</span>
                 <div className="flex items-center gap-1.5">
                    <Signal className={cn("w-3 h-3 text-white")} />
                    <Wifi className={cn("w-3 h-3 text-white")} />
                    <Battery className={cn("w-3 h-3 rotate-90 text-white")} />
                 </div>
              </div>

              {device.notchType !== 'none' && (
                <div className={cn(
                  "absolute top-0 left-1/2 -translate-x-1/2 z-[150] flex items-center justify-center bg-[#1a1a1a] pointer-events-none",
                  device.notchType === 'island' && "w-32 h-8 top-3 rounded-full",
                  device.notchType === 'notch' && "w-44 h-9 rounded-b-[28px]",
                  device.notchType === 'punch' && "w-4 h-4 top-4 rounded-full"
                )}>
                  <div className="w-10 h-1 bg-white/10 rounded-full" />
                </div>
              )}
              
              <div ref={canvasRef} className="relative w-full h-full flex flex-col overflow-hidden transform-gpu pointer-events-auto" style={{ backgroundColor: 'transparent' }}>
                {isGenerating ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-8 p-12 text-center bg-transparent">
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
                        onElementClick={(name, rect, text) => handleElementSelect(name, rect, viewId, text)}
                        theme={theme}
                      />
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-4 bg-transparent">
                        <Monitor className="w-12 h-12 text-white/10" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Select a screen to preview</p>
                      </div>
                    )}

                    {/* Visual Selection Outline */}
                    {selectedElement && selectedElement.rect && selectedElement.viewId === viewId && (
                      <div 
                        className={cn(
                          "selected-element-outline",
                          isResizing && "ring-primary shadow-[0_0_20px_rgba(213,74,247,0.4)]",
                          isEditingText && "ring-0 shadow-none border-none"
                        )}
                        style={{
                          left: selectedElement.rect.left,
                          top: selectedElement.rect.top,
                          width: selectedElement.rect.width,
                          height: selectedElement.rect.height,
                        }}
                        onDoubleClick={() => {
                          if (selectedElement.name === "Text" || selectedElement.text) {
                            setIsEditingText(true);
                            setTempText(selectedElement.text || "");
                          }
                        }}
                      >
                        {!isEditingText && (
                          <div className="absolute -top-10 left-0 right-0 flex items-center justify-between pointer-events-auto">
                            <div className="flex items-center gap-1 bg-primary px-3 py-1.5 rounded-lg shadow-xl ring-1 ring-white/20">
                              <span className="text-[9px] font-black uppercase text-white tracking-widest mr-2">{selectedElement.name}</span>
                              <button 
                                onClick={() => {
                                  if (selectedElement.name === "Text" || selectedElement.text) {
                                    setIsEditingText(true);
                                    setTempText(selectedElement.text || "");
                                  } else {
                                    onRefine?.(`Refine the selected ${selectedElement.name} component.`);
                                  }
                                }}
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
                        )}

                        {isEditingText ? (
                          <textarea
                            autoFocus
                            className="absolute inset-0 bg-primary/10 text-white outline-none p-0 m-0 border-2 border-primary rounded-sm resize-none overflow-hidden text-[inherit] font-[inherit] leading-[inherit] text-center"
                            value={tempText}
                            onChange={(e) => setTempText(e.target.value)}
                            onBlur={handleTextEditSubmit}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleTextEditSubmit();
                              }
                              if (e.key === 'Escape') {
                                setIsEditingText(false);
                              }
                            }}
                          />
                        ) : (
                          <>
                            {/* Resize Handle (Bottom) */}
                            <div 
                              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-3 bg-primary rounded-full cursor-ns-resize flex items-center justify-center shadow-lg border border-white/20 hover:scale-110 transition-transform pointer-events-auto active:scale-95"
                              onMouseDown={startResizing}
                            >
                              <GripHorizontal className="w-2.5 h-2.5 text-white" />
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {isMultiView && (
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">{device.name}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
