
"use client";

import { VFile, ProjectTheme, DataSource } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Smartphone, Type, Palette, Layout, MousePointer2, Settings2, Box, Sparkles, Activity, Cpu, Zap, ShieldCheck, Code, Layers, Database, Link, ArrowRight, AlignLeft, AlignCenter, AlignRight, MoveHorizontal, MoveVertical, Droplets } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface InspectorPanelProps {
  activeFile: VFile | undefined;
  theme: ProjectTheme;
  onRefine: (p: string) => void;
  dataSources?: DataSource[];
}

export function InspectorPanel({ activeFile, theme, onRefine, dataSources = [] }: InspectorPanelProps) {
  const [rawStyle, setRawStyle] = useState("");
  const [contentUpdate, setContentUpdate] = useState("");
  const [selectedSourceId, setSelectedSourceId] = useState("");
  const [bgColor, setBgColor] = useState("#000000");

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
           <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              {activeFile.type === 'native' ? <Cpu className="w-4 h-4 text-primary" /> : <Box className="w-4 h-4 text-primary" />}
           </div>
        </div>

        <Tabs defaultValue="props" className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-white/5 border border-white/5 p-1 rounded-xl h-10">
            <TabsTrigger value="props" className="text-[9px] font-black uppercase rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Props</TabsTrigger>
            <TabsTrigger value="styles" className="text-[9px] font-black uppercase rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Style</TabsTrigger>
            <TabsTrigger value="data" className="text-[9px] font-black uppercase rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Data</TabsTrigger>
          </TabsList>
          
          <TabsContent value="props" className="pt-6 space-y-8 animate-in fade-in slide-in-from-bottom-2">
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && contentUpdate.trim()) {
                      onRefine(`Update the text of the selected component to: "${contentUpdate}"`);
                      setContentUpdate("");
                    }
                  }}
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
                <Layout className="w-3.5 h-3.5" /> Alignment & Layout
              </label>
              <div className="space-y-6">
                <div className="space-y-3">
                  <span className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-widest">Horizontal Positioning</span>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline" size="sm" className="h-8 p-0 border-white/5 hover:border-primary/40" onClick={() => onRefine("Send the selected component to the LEFT side of its parent container using flex alignment.")}>
                      <AlignLeft className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 p-0 border-white/5 hover:border-primary/40" onClick={() => onRefine("CENTER the selected component horizontally within its parent container.")}>
                      <AlignCenter className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 p-0 border-white/5 hover:border-primary/40" onClick={() => onRefine("Send the selected component to the RIGHT side of its parent container using flex alignment.")}>
                      <AlignRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-widest">Distribution (Space Between)</span>
                  <Button variant="outline" size="sm" className="w-full h-9 border-white/5 hover:border-primary/40 text-[9px] font-black uppercase" onClick={() => onRefine("Update the parent container of the selected component to use justifyContent: 'space-between' to distribute its children horizontally.")}>
                    <MoveHorizontal className="w-3.5 h-3.5 mr-2" /> Distribute Icons
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="styles" className="pt-6 space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-5">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5" /> Background Color
              </label>
              <div className="flex gap-3">
                <div 
                  className="w-10 h-10 rounded-xl border border-white/10 shadow-lg relative overflow-hidden group cursor-pointer shrink-0" 
                  style={{ backgroundColor: bgColor }} 
                >
                   <input 
                     type="color" 
                     className="absolute inset-0 opacity-0 cursor-pointer"
                     value={bgColor}
                     onChange={(e) => setBgColor(e.target.value)}
                   />
                </div>
                <Input 
                  value={bgColor} 
                  onChange={(e) => setBgColor(e.target.value)} 
                  className="h-10 text-[11px] font-mono uppercase bg-black/40 border-white/5 rounded-xl flex-1"
                />
                <Button 
                  size="sm"
                  className="h-10 px-3 bg-primary/10 hover:bg-primary/20 text-primary border-none"
                  onClick={() => onRefine(`Update the background color of the selected component to ${bgColor}. If this is the root container, ensure the entire screen background is updated.`)}
                >
                  Apply
                </Button>
              </div>
            </div>

            <div className="space-y-5 pt-4 border-t border-white/5">
               <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-[10px] font-bold uppercase text-white/60 tracking-tight">Corner Radius</Label>
                  <span className="text-[10px] font-mono text-primary">{theme.radius}px</span>
                </div>
                <Slider value={[theme.radius]} max={40} step={2} />
              </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-white/5">
              <label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-primary" /> Raw StyleSheet
              </label>
              <textarea 
                className="w-full relative min-h-[100px] font-mono text-[10px] bg-black/40 border border-white/5 rounded-xl p-3 leading-relaxed scrollbar-hide resize-none text-white/80"
                placeholder="flex: 1, backgroundColor: '#000'..."
                value={rawStyle}
                onChange={(e) => setRawStyle(e.target.value)}
              />
              <Button 
                size="sm" 
                className="w-full bg-primary/10 hover:bg-primary/20 text-primary border-none text-[9px] font-black uppercase h-8 rounded-lg"
                onClick={() => {
                  if (rawStyle.trim()) {
                    onRefine(`Update the selected component style directly with these properties: ${rawStyle}`);
                  }
                }}
              >
                Apply Custom CSS
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="data" className="pt-6 space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-6">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-sky-500" /> API Logic Mapper
              </label>
              
              <div className="space-y-4">
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Map any generic REST response fields directly to your screen logic.
                </p>
                
                <select 
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 h-10 text-[11px] text-white/80 focus:ring-1 focus:ring-primary/50 outline-none"
                  value={selectedSourceId}
                  onChange={(e) => setSelectedSourceId(e.target.value)}
                >
                  <option value="">Select Generic Connector...</option>
                  {dataSources.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>

                {activeSource && (
                  <div className="space-y-4 pt-4 animate-in fade-in">
                    <div className="p-3 rounded-xl bg-sky-500/5 border border-sky-500/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase text-sky-500">Schema Detected</span>
                        <ShieldCheck className="w-3 h-3 text-sky-500" />
                      </div>
                      <div className="space-y-1">
                        {Object.entries(activeSource.schema || {}).map(([field, type]) => (
                          <div key={field} className="flex justify-between items-center text-[9px] font-mono">
                            <span className="text-white/60">{field}</span>
                            <span className="text-primary/60">{type}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[8px] font-black uppercase text-muted-foreground/40">Data Linking Engine</label>
                      <Button 
                        size="sm" 
                        className="w-full h-10 bg-primary/20 text-primary border border-primary/30 text-[9px] font-black uppercase rounded-xl hover:bg-primary hover:text-white group"
                        onClick={() => onRefine(`Architect a production-ready logic link for the ${activeSource.name} API. Implement a custom useFetch hook with Zod schema validation for the ${activeSource.endpoint} endpoint. Then, bind this data to a high-fidelity scrollable list on the current screen.`)}
                      >
                        <Zap className="w-3.5 h-3.5 mr-2 fill-primary group-hover:fill-white" /> Architect Binding
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 space-y-4">
               <label className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-green-500" /> Live Data Status
               </label>
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Link className="w-4 h-4 text-muted-foreground" />
                    <span className="text-[10px] font-bold uppercase text-white/40">Module Linking</span>
                  </div>
                  <span className="text-[9px] font-mono text-muted-foreground/40">READY</span>
               </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}
