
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
  Navigation, Globe, Bell, History, Info, Maximize, CornerDownRight, AlignVerticalJustifyCenter, AlignHorizontalJustifyCenter, Grid3X3, Plus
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
  const [rawStyle, setRawStyle] = useState("");
  const [contentUpdate, setContentUpdate] = useState("");
  const [selectedSourceId, setSelectedSourceId] = useState("");
  const [bgColor, setBgColor] = useState("#000000");
  
  // Visual styling states
  const [padding, setPadding] = useState(16);
  const [borderRadius, setBorderRadius] = useState(8);
  const [actionChain, setActionChain] = useState<{id: string, type: string}[]>([{id: '1', type: 'Navigate'}]);

  if (!activeFile || (activeFile.type !== 'screen' && activeFile.type !== 'native')) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-30 gap-6">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center animate-[spin_10s_linear_infinite]">
           <MousePointer2 className="w-6 h-6" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed max-w-[140px]">
          Select a UI component to inspect properties
        </p>
      </div>
    );
  }

  const activeSource = dataSources.find(s => s.id === selectedSourceId);

  return (
    <ScrollArea className="flex-1">
      <div className="p-5 space-y-8 pb-12">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-white">{activeFile.name}</h3>
              <p className="text-[9px] text-primary font-mono uppercase tracking-tighter">Active Node</p>
           </div>
           <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={onDelete}>
              <Trash2 className="w-4 h-4" />
           </Button>
        </div>

        <Tabs defaultValue="props" className="w-full">
          <TabsList className="w-full grid grid-cols-4 bg-white/5 border border-white/5 p-1 rounded-xl h-10">
            <TabsTrigger value="props" className="text-[8px] font-black uppercase rounded-lg">Props</TabsTrigger>
            <TabsTrigger value="styles" className="text-[8px] font-black uppercase rounded-lg">Style</TabsTrigger>
            <TabsTrigger value="actions" className="text-[8px] font-black uppercase rounded-lg">Logic</TabsTrigger>
            <TabsTrigger value="data" className="text-[8px] font-black uppercase rounded-lg">Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="props" className="pt-6 space-y-8">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Type className="w-3.5 h-3.5" /> Content Editor
              </label>
              <div className="space-y-3">
                <Input 
                  placeholder="Change text content..." 
                  className="bg-black/40 border-white/5 text-[11px] h-10 rounded-xl"
                  value={contentUpdate}
                  onChange={(e) => setContentUpdate(e.target.value)}
                />
                <Button 
                  size="sm" 
                  className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-none text-[9px] font-black uppercase h-8 rounded-lg"
                  onClick={() => {
                    if (contentUpdate.trim()) {
                      onRefine(`Update the text of the selected component to: "${contentUpdate}"`);
                      setContentUpdate("");
                    }
                  }}
                >
                  Update Content
                </Button>
              </div>
            </div>

            <div className="space-y-5 pt-8 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Grid3X3 className="w-3.5 h-3.5" /> Flex Alignment
              </label>
              <div className="grid grid-cols-3 gap-2 p-2 bg-black/40 rounded-xl border border-white/5">
                {[
                  { icon: <AlignLeft className="w-4 h-4" />, align: 'flex-start' },
                  { icon: <AlignCenter className="w-4 h-4" />, align: 'center' },
                  { icon: <AlignRight className="w-4 h-4" />, align: 'flex-end' },
                  { icon: <AlignVerticalJustifyCenter className="w-4 h-4 rotate-90" />, align: 'space-between' },
                  { icon: <AlignHorizontalJustifyCenter className="w-4 h-4" />, align: 'space-evenly' },
                  { icon: <Maximize className="w-4 h-4" />, align: 'stretch' }
                ].map((item, i) => (
                  <Button 
                    key={i} 
                    variant="ghost" 
                    className="h-10 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg"
                    onClick={() => onRefine(`Set flex alignment to ${item.align}`)}
                  >
                    {item.icon}
                  </Button>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="actions" className="pt-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[9px] font-black uppercase text-primary tracking-[0.2em]">Action Flow</label>
                <Button size="sm" variant="ghost" className="h-6 px-2 text-[9px] text-white/60 hover:text-white" onClick={() => setActionChain([...actionChain, {id: Math.random().toString(), type: 'API Request'}])}>
                  <Plus className="w-3 h-3 mr-1" /> Add Step
                </Button>
              </div>

              <div className="space-y-3 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                {actionChain.map((step, idx) => (
                  <div key={step.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-white/10 bg-[#080808] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <span className="text-[10px] font-mono">{idx + 1}</span>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-3 rounded-xl border border-white/10 bg-white/[0.02] shadow">
                      <select 
                        className="w-full bg-transparent text-[10px] font-bold text-white uppercase tracking-wider outline-none"
                        value={step.type}
                        onChange={(e) => {
                          const newChain = [...actionChain];
                          newChain[idx].type = e.target.value;
                          setActionChain(newChain);
                        }}
                      >
                        <option>Navigate</option>
                        <option>API Request</option>
                        <option>Update State</option>
                        <option>Show Alert</option>
                        <option>Condition</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <Button 
                className="w-full h-10 bg-primary hover:bg-primary/90 text-white font-bold text-[10px] uppercase tracking-widest mt-4"
                onClick={() => onRefine(`Bind this action flow to the selected component's onPress event: ${actionChain.map(s => s.type).join(' -> ')}.`)}
              >
                <Cpu className="w-4 h-4 mr-2" /> Forge Logic Chain
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="styles" className="pt-6 space-y-8">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Box className="w-3.5 h-3.5" /> Spacing & Sizing
              </label>
              
              <div className="space-y-4 bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/60">Padding</span>
                  <span className="text-[10px] font-mono text-primary">{padding}px</span>
                </div>
                <Slider value={[padding]} min={0} max={64} step={4} onValueChange={([v]) => setPadding(v)} onValueCommit={([v]) => onRefine(`Set padding to ${v}px`)} className="h-1" />
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[10px] text-white/60">Border Radius</span>
                  <span className="text-[10px] font-mono text-primary">{borderRadius}px</span>
                </div>
                <Slider value={[borderRadius]} min={0} max={100} step={2} onValueChange={([v]) => setBorderRadius(v)} onValueCommit={([v]) => onRefine(`Set border radius to ${v}px`)} className="h-1" />
              </div>
            </div>

            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5" /> Color Palette
              </label>
              <div className="flex gap-3">
                <div 
                  className="w-10 h-10 rounded-xl border border-white/10 shadow-lg relative overflow-hidden" 
                  style={{ backgroundColor: bgColor }} 
                >
                   <input type="color" className="absolute inset-0 opacity-0 cursor-pointer" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                </div>
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 text-[11px] font-mono bg-black/40 border-white/5 rounded-xl flex-1" />
                <Button size="sm" className="h-10 bg-primary/10 text-primary" onClick={() => onRefine(`Set background to ${bgColor}`)}>Apply</Button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-primary" /> Custom CSS
              </label>
              <textarea 
                className="w-full min-h-[80px] font-mono text-[10px] bg-black/40 border border-white/5 rounded-xl p-3 resize-none text-white/80"
                placeholder="flex: 1, backgroundColor: '#000'..."
                value={rawStyle}
                onChange={(e) => setRawStyle(e.target.value)}
              />
              <Button size="sm" className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold text-[9px] uppercase tracking-widest" onClick={() => onRefine(`Update style: ${rawStyle}`)}>Inject Styles</Button>
            </div>
          </TabsContent>

          <TabsContent value="data" className="pt-6 space-y-8">
            <div className="space-y-6">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-sky-500" /> API Logic Mapper
              </label>
              <select 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 h-10 text-[11px] text-white/80 outline-none"
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
              >
                <option value="">Select Generic Connector...</option>
                {dataSources.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {activeSource && (
                <Button size="sm" className="w-full h-10 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-[9px] font-black uppercase rounded-xl transition-all" onClick={() => onRefine(`Fetch data from ${activeSource.endpoint} and map it to this list/component.`)}>
                  <Zap className="w-3.5 h-3.5 mr-2 fill-primary" /> Bind Connector
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}
