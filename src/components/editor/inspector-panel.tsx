
"use client";

import { VFile, ProjectTheme, DataSource } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, Type, Palette, Layout, MousePointer2, Box, Sparkles, Cpu, 
  Zap, Code, Database, Link, ArrowRight, AlignLeft, AlignCenter, 
  AlignRight, MoveHorizontal, Droplets, Trash2, PlayCircle, 
  Navigation, Globe, Bell, History, Info, Maximize, CornerDownRight, 
  AlignVerticalJustifyCenter, AlignHorizontalJustifyCenter, Grid3X3, Plus,
  Layers, Square, Image as ImageIcon, Move, Minimize, Ruler
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface InspectorPanelProps {
  activeFile: VFile | undefined;
  theme: ProjectTheme;
  onRefine: (p: string) => void;
  onDelete: () => void;
  dataSources?: DataSource[];
}

export function InspectorPanel({ activeFile, theme, onRefine, onDelete, dataSources = [] }: InspectorPanelProps) {
  const [contentUpdate, setContentUpdate] = useState("");
  const [bgColor, setBgColor] = useState("#000000");
  const [padding, setPadding] = useState(16);
  const [margin, setMargin] = useState(0);
  const [gap, setGap] = useState(12);
  const [borderRadius, setBorderRadius] = useState(12);
  const [shadowDepth, setShadowDepth] = useState(0);
  const [zIndex, setZIndex] = useState(0);
  const [opacity, setOpacity] = useState(100);

  if (!activeFile || (activeFile.type !== 'screen' && activeFile.type !== 'native')) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-30 gap-6">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center animate-[spin_10s_linear_infinite]">
           <MousePointer2 className="w-6 h-6" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed max-w-[140px]">
          Select a UI component to inspect and refine properties
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-5 space-y-8 pb-12">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-white">{activeFile.name}</h3>
              <p className="text-[9px] text-primary font-mono uppercase tracking-tighter">Active Component</p>
           </div>
           <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={onDelete}>
              <Trash2 className="w-4 h-4" />
           </Button>
        </div>

        <Tabs defaultValue="style" className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-white/5 border border-white/5 p-1 rounded-xl h-10">
            <TabsTrigger value="style" className="text-[8px] font-black uppercase rounded-lg">Style</TabsTrigger>
            <TabsTrigger value="layout" className="text-[8px] font-black uppercase rounded-lg">Layout</TabsTrigger>
            <TabsTrigger value="content" className="text-[8px] font-black uppercase rounded-lg">Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="style" className="pt-6 space-y-8">
            {/* Background & Appearance */}
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5" /> Appearance
              </label>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl border border-white/10 shadow-lg relative overflow-hidden" style={{ backgroundColor: bgColor }}>
                   <input type="color" className="absolute inset-0 opacity-0 cursor-pointer" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                </div>
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 text-[11px] font-mono bg-black/40 border-white/5 rounded-xl flex-1 uppercase" />
                <Button size="sm" className="h-10 bg-primary/10 text-primary px-4" onClick={() => onRefine(`Set background color to ${bgColor}`)}>Set</Button>
              </div>

              <div className="space-y-4 bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-white/40 uppercase font-bold">Corner Radius</span>
                  <span className="text-[10px] font-mono text-primary">{borderRadius}px</span>
                </div>
                <Slider value={[borderRadius]} max={100} step={2} onValueChange={([v]) => setBorderRadius(v)} onValueCommit={([v]) => onRefine(`Set borderRadius to ${v}px`)} className="h-1" />
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[9px] text-white/40 uppercase font-bold">Opacity</span>
                  <span className="text-[10px] font-mono text-primary">{opacity}%</span>
                </div>
                <Slider value={[opacity]} max={100} step={5} onValueChange={([v]) => setOpacity(v)} onValueCommit={([v]) => onRefine(`Set opacity to ${v / 100}`)} className="h-1" />
              </div>
            </div>

            {/* Elevation & Effects */}
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" /> Elevation & Position
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-3 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                   <span className="text-[8px] font-black text-white/30 uppercase block">Shadow Depth</span>
                   <Slider value={[shadowDepth]} max={20} step={1} onValueChange={([v]) => setShadowDepth(v)} onValueCommit={([v]) => onRefine(`Add a shadow with depth level ${v}`)} className="h-1" />
                </div>
                <div className="space-y-2">
                   <span className="text-[8px] font-black text-white/30 uppercase block px-1">Z-Index</span>
                   <Input 
                     type="number" 
                     className="h-8 bg-black/40 border-white/5 text-[10px]" 
                     value={zIndex} 
                     onChange={(e) => setZIndex(Number(e.target.value))}
                     onBlur={() => onRefine(`Set zIndex to ${zIndex}`)}
                   />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 h-8 text-[9px] font-black uppercase border-white/5" onClick={() => onRefine("Set position to 'absolute' and center it.")}>Make Absolute</Button>
                <Button variant="outline" className="flex-1 h-8 text-[9px] font-black uppercase border-white/5" onClick={() => onRefine("Set overflow to 'hidden'.")}>Clip Content</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="layout" className="pt-6 space-y-8">
            {/* Spacing Matrix */}
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Maximize className="w-3.5 h-3.5" /> Spacing & Gap
              </label>
              <div className="space-y-4 bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-white/40 uppercase font-bold">Inner Padding</span>
                  <span className="text-[10px] font-mono text-primary">{padding}px</span>
                </div>
                <Slider value={[padding]} max={100} step={4} onValueChange={([v]) => setPadding(v)} onValueCommit={([v]) => onRefine(`Set padding to ${v}px`)} className="h-1" />
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[9px] text-white/40 uppercase font-bold">Outer Margin</span>
                  <span className="text-[10px] font-mono text-primary">{margin}px</span>
                </div>
                <Slider value={[margin]} max={100} step={4} onValueChange={([v]) => setMargin(v)} onValueCommit={([v]) => onRefine(`Set margin to ${v}px`)} className="h-1" />

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[9px] text-white/40 uppercase font-bold">Item Gap</span>
                  <span className="text-[10px] font-mono text-primary">{gap}px</span>
                </div>
                <Slider value={[gap]} max={64} step={2} onValueChange={([v]) => setGap(v)} onValueCommit={([v]) => onRefine(`Set gap between items to ${v}px`)} className="h-1" />
              </div>
            </div>

            {/* Flex Alignment */}
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Grid3X3 className="w-3.5 h-3.5" /> Flexbox Engine
              </label>
              <div className="grid grid-cols-3 gap-2 p-2 bg-black/40 rounded-xl border border-white/5">
                {[
                  { icon: <AlignLeft className="w-4 h-4" />, label: 'flex-start', cmd: 'justifyContent' },
                  { icon: <AlignCenter className="w-4 h-4" />, label: 'center', cmd: 'justifyContent' },
                  { icon: <AlignRight className="w-4 h-4" />, label: 'flex-end', cmd: 'justifyContent' },
                  { icon: <AlignVerticalJustifyCenter className="w-4 h-4 rotate-90" />, label: 'space-between', cmd: 'justifyContent' },
                  { icon: <AlignHorizontalJustifyCenter className="w-4 h-4" />, label: 'center', cmd: 'alignItems' },
                  { icon: <Maximize className="w-4 h-4" />, label: 'stretch', cmd: 'alignItems' }
                ].map((item, i) => (
                  <Button 
                    key={i} 
                    variant="ghost" 
                    className="h-10 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg group relative"
                    onClick={() => onRefine(`Set ${item.cmd} to ${item.label}`)}
                  >
                    {item.icon}
                    <span className="absolute bottom-0 text-[6px] font-black uppercase opacity-0 group-hover:opacity-40">{item.label}</span>
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                 <Button variant="outline" className="flex-1 h-8 text-[9px] font-black uppercase border-white/5" onClick={() => onRefine("Set flex to 1.")}>Expand (Flex 1)</Button>
                 <Button variant="outline" className="flex-1 h-8 text-[9px] font-black uppercase border-white/5" onClick={() => onRefine("Set flex to 0.")}>Shrink (Flex 0)</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="content" className="pt-6 space-y-8">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Type className="w-3.5 h-3.5" /> Content Editor
              </label>
              <div className="space-y-3">
                <Input 
                  placeholder="Text content..." 
                  className="bg-black/40 border-white/5 text-[11px] h-10 rounded-xl"
                  value={contentUpdate}
                  onChange={(e) => setContentUpdate(e.target.value)}
                />
                <Button 
                  size="sm" 
                  className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-none text-[9px] font-black uppercase h-8 rounded-lg"
                  onClick={() => {
                    if (contentUpdate.trim()) {
                      onRefine(`Update the text content to: "${contentUpdate}"`);
                      setContentUpdate("");
                    }
                  }}
                >
                  Update Content
                </Button>
              </div>
            </div>

            <div className="space-y-5 border-t border-white/5 pt-6">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5" /> Media Settings
              </label>
              <div className="grid grid-cols-2 gap-2">
                 <Button variant="outline" className="h-8 text-[8px] font-black uppercase" onClick={() => onRefine("Set image resizeMode to 'cover'.")}>Cover</Button>
                 <Button variant="outline" className="h-8 text-[8px] font-black uppercase" onClick={() => onRefine("Set image resizeMode to 'contain'.")}>Contain</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}
