"use client";

import { useState, useEffect, useCallback } from 'react';
import { generateUILayoutFromPrompt } from '@/ai/flows/generate-ui-layout-from-prompt';
import { refineUILayout } from '@/ai/flows/refine-ui-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Download, 
  Smartphone, 
  Undo2, 
  Redo2,
  MousePointer2,
  Type,
  Palette,
  Maximize2,
  Plus,
  Trash2,
  Layers,
  Search,
  Box,
  Eye,
  Code2,
  ChevronRight,
  ChevronDown,
  Layout,
  Component,
  Zap,
  Smartphone as PhoneIcon,
  Image as ImageIcon,
  Square,
  Wand2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Mobile Component interface
interface MobileComponent {
  id: string;
  type: string;
  text?: string;
  src?: string;
  className?: string;
  style?: Record<string, string>;
  children?: MobileComponent[];
}

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [layout, setLayout] = useState<MobileComponent[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState<'mobile' | 'tablet'>('mobile');
  
  const addIds = (items: any[]): MobileComponent[] => {
    return items.map((item) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      children: item.children ? addIds(item.children) : [],
    }));
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateUILayoutFromPrompt({ prompt });
      setLayout(addIds(result.layout));
      toast({ title: "Forge Success", description: "Expo components generated with Gemini." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Forge Failed", description: "Gemini couldn't process this prompt. Please try again." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async () => {
    if (!refinePrompt.trim() || layout.length === 0) return;
    setIsRefining(true);
    try {
      // Strip IDs before sending to AI to reduce token usage and noise
      const stripIds = (elements: MobileComponent[]): any[] => {
        return elements.map(({ id, ...rest }) => ({
          ...rest,
          children: rest.children ? stripIds(rest.children) : []
        }));
      };

      const result = await refineUILayout({ 
        currentLayout: stripIds(layout), 
        refinementPrompt: refinePrompt 
      });
      setLayout(addIds(result.layout));
      setRefinePrompt('');
      toast({ title: "Refinement Success", description: "Gemini updated the layout successfully." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Refine Failed", description: "Gemini encountered an error while refining." });
    } finally {
      setIsRefining(false);
    }
  };

  const findElement = useCallback((elements: MobileComponent[], id: string): MobileComponent | null => {
    for (const el of elements) {
      if (el.id === id) return el;
      if (el.children) {
        const found = findElement(el.children, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const selectedElement = selectedElementId ? findElement(layout, selectedElementId) : null;

  const updateElement = (id: string, updates: Partial<MobileComponent>) => {
    const updateRecursive = (elements: MobileComponent[]): MobileComponent[] => {
      return elements.map((el) => {
        if (el.id === id) return { ...el, ...updates };
        if (el.children) return { ...el, children: updateRecursive(el.children) };
        return el;
      });
    };
    setLayout(updateRecursive(layout));
  };

  const updateStyle = (id: string, styleKey: string, value: string) => {
    const element = findElement(layout, id);
    if (!element) return;
    updateElement(id, {
      style: { ...element.style, [styleKey]: value }
    });
  };

  const deleteElement = (id: string) => {
    const filterRecursive = (elements: MobileComponent[]): MobileComponent[] => {
      return elements
        .filter((el) => el.id !== id)
        .map((el) => ({
          ...el,
          children: el.children ? filterRecursive(el.children) : [],
        }));
    };
    setLayout(filterRecursive(layout));
    setSelectedElementId(null);
  };

  const handleExport = () => {
    const serializeRN = (elements: MobileComponent[]): string => {
      return elements.map(el => {
        const styleObj = JSON.stringify(el.style || {}, null, 2);
        const childrenStr = el.children && el.children.length > 0 
          ? serializeRN(el.children) 
          : (el.text || '');
        
        let propsStr = '';
        if (el.src) propsStr += ` source={{ uri: '${el.src}' }}`;
        propsStr += ` style={styles.${el.id.replace(/[0-9]/g, 'a')}}`;

        return `    <${el.type}${propsStr}>
      ${childrenStr}
    </${el.type}>`;
      }).join('\n');
    };

    const serializeStyles = (elements: MobileComponent[]): string => {
      return elements.map(el => {
        let res = `  ${el.id.replace(/[0-9]/g, 'a')}: ${JSON.stringify(el.style || {}, null, 4)},`;
        if (el.children) res += '\n' + serializeStyles(el.children);
        return res;
      }).join('\n');
    };

    const componentTypes = Array.from(new Set(layout.map(c => c.type)));
    const imports = componentTypes.join(', ');

    const expoCode = `import React from 'react';
import { StyleSheet, ${imports}, SafeAreaView } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
${serializeRN(layout)}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121014',
  },
${serializeStyles(layout)}
});`;

    const blob = new Blob([expoCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'App.js';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Expo App Exported", description: "App.js with StyleSheet has been downloaded." });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden selection:bg-primary/30">
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 pr-4 border-r border-border/50">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
               <Zap className="w-5 h-5 text-white fill-white" />
             </div>
             <span className="font-bold text-sm tracking-tight hidden lg:block">FORGE MOBILE STUDIO</span>
          </div>
          <div className="flex items-center gap-4 px-2">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Powered by Gemini</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
          <Button 
            variant={viewportWidth === 'mobile' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-3 rounded-lg text-xs", viewportWidth === 'mobile' && "bg-card shadow-sm")}
            onClick={() => setViewportWidth('mobile')}
          >
            <Smartphone className="h-3.5 w-3.5 mr-2" /> iPhone 15
          </Button>
          <Button 
            variant={viewportWidth === 'tablet' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-3 rounded-lg text-xs", viewportWidth === 'tablet' && "bg-card shadow-sm")}
            onClick={() => setViewportWidth('tablet')}
          >
            <PhoneIcon className="h-3.5 w-3.5 mr-2 rotate-90" /> iPad
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg shadow-primary/10" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export Expo
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0">
          <Tabs defaultValue="ai" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-12 border-b border-border/50 px-2 gap-2">
              <TabsTrigger value="ai" className="text-[11px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50 px-4">AI Forge</TabsTrigger>
              <TabsTrigger value="layers" className="text-[11px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50 px-4">Layers</TabsTrigger>
            </TabsList>

            <TabsContent value="ai" className="flex-1 flex flex-col p-4 gap-6 overflow-hidden">
              <ScrollArea className="flex-1 -mx-4 px-4">
                <div className="space-y-6 pb-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Initial Prompt</label>
                    <Textarea 
                      placeholder="e.g. A meditation app home screen..." 
                      className="min-h-[120px] resize-none bg-muted/10 border-border/50 focus-visible:ring-primary text-sm"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                    <Button 
                      className="w-full bg-primary hover:bg-primary/90 h-11 font-bold rounded-xl shadow-lg" 
                      onClick={handleGenerate}
                      disabled={isGenerating || !prompt}
                    >
                      {isGenerating ? "FORGING..." : "GENERATE SCREEN"}
                    </Button>
                  </div>

                  <Separator className="bg-border/30" />

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Refine with Gemini</label>
                    <Textarea 
                      placeholder="e.g. Change all buttons to be circular and use a gradient..." 
                      className="min-h-[100px] resize-none bg-muted/10 border-border/50 focus-visible:ring-primary text-sm"
                      value={refinePrompt}
                      onChange={(e) => setRefinePrompt(e.target.value)}
                    />
                    <Button 
                      variant="secondary"
                      className="w-full bg-secondary hover:bg-secondary/90 h-11 font-bold rounded-xl" 
                      onClick={handleRefine}
                      disabled={isRefining || !refinePrompt || layout.length === 0}
                    >
                      <Wand2 className="w-4 h-4 mr-2" />
                      {isRefining ? "REFINING..." : "APPLY REFINEMENT"}
                    </Button>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-border/30">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Native Atoms</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { name: 'View', icon: <Square className="w-4 h-4" /> },
                        { name: 'Text', icon: <Type className="w-4 h-4" /> },
                        { name: 'Image', icon: <ImageIcon className="w-4 h-4" /> },
                        { name: 'Button', icon: <MousePointer2 className="w-4 h-4" /> },
                      ].map(item => (
                        <div key={item.name} className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/50 bg-muted/5 hover:bg-muted/20 cursor-pointer group transition-all">
                          <div className="w-9 h-9 rounded-lg bg-muted/10 flex items-center justify-center mb-2 group-hover:bg-primary/20 group-hover:text-primary">
                            {item.icon}
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="layers" className="flex-1 overflow-auto p-2">
              <ScrollArea className="h-full">
                {layout.map(el => (
                  <LayerItem key={el.id} element={el} selectedId={selectedElementId} onSelect={setSelectedElementId} depth={0} />
                ))}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        <main className="flex-1 bg-[#1A161C] relative overflow-auto p-12 canvas-grid flex justify-center items-start">
          <div 
            className={cn(
              "bg-white shadow-[0_0_100px_rgba(0,0,0,0.5)] transition-all duration-500 min-h-[812px] origin-top rounded-[40px] border-[12px] border-[#333] relative overflow-hidden",
              viewportWidth === 'mobile' && "w-[375px]",
              viewportWidth === 'tablet' && "w-[500px]"
            )}
            onClick={() => setSelectedElementId(null)}
          >
            {/* Phone Notch Simulation */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#333] rounded-b-2xl z-50 flex items-center justify-center">
              <div className="w-12 h-1 bg-white/20 rounded-full" />
            </div>

            <div className="relative w-full h-full min-h-[790px] pt-10 text-black overflow-hidden bg-[#121014]">
              {layout.length > 0 ? (
                layout.map(comp => (
                  <MobileRenderer 
                    key={comp.id} 
                    component={comp} 
                    selectedId={selectedElementId} 
                    onSelect={(e, id) => {
                      e.stopPropagation();
                      setSelectedElementId(id);
                    }} 
                  />
                ))
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-6">
                   <Zap className="w-10 h-10 text-primary animate-pulse" />
                   <p className="text-center text-sm px-10">Describe your vision to begin forging with Gemini.</p>
                </div>
              )}
            </div>
          </div>
        </main>

        <aside className="w-[320px] border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b border-border/50 flex items-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-widest">Property Inspector</span>
          </div>

          <ScrollArea className="flex-1">
            {!selectedElement ? (
              <div className="p-12 text-center text-sm text-muted-foreground opacity-50 flex flex-col items-center gap-4">
                <Smartphone className="w-10 h-10" />
                <p>Select a native component to edit styles</p>
              </div>
            ) : (
              <div className="p-5 space-y-8">
                <div className="flex items-center justify-between">
                   <span className="font-bold text-xs uppercase tracking-widest text-primary">{selectedElement.type}</span>
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteElement(selectedElement.id)}>
                      <Trash2 className="h-4 w-4" />
                   </Button>
                </div>

                <div className="space-y-4">
                  <SectionTitle title="Content" icon={<Type className="w-3 h-3" />} />
                  {selectedElement.text !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Text Content</label>
                      <Textarea 
                        value={selectedElement.text} 
                        onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                        className="text-xs bg-muted/10 min-h-[60px]"
                      />
                    </div>
                  )}
                  {selectedElement.src !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Image Source (URI)</label>
                      <Input 
                        value={selectedElement.src} 
                        onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                        className="text-xs bg-muted/10"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                   <SectionTitle title="Native Styles" icon={<Palette className="w-3 h-3" />} />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground uppercase font-bold">Background</label>
                        <input 
                          type="color" 
                          className="w-full h-8 rounded border-0 bg-transparent cursor-pointer"
                          value={selectedElement.style?.backgroundColor || '#121014'}
                          onChange={(e) => updateStyle(selectedElement.id, 'backgroundColor', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground uppercase font-bold">Color</label>
                        <input 
                          type="color" 
                          className="w-full h-8 rounded border-0 bg-transparent cursor-pointer"
                          value={selectedElement.style?.color || '#ffffff'}
                          onChange={(e) => updateStyle(selectedElement.id, 'color', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold">Flex</label>
                          <Input 
                            value={selectedElement.style?.flex || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'flex', e.target.value)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="e.g. 1"
                          />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold">Radius</label>
                          <Input 
                            value={selectedElement.style?.borderRadius || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'borderRadius', e.target.value)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="e.g. 20"
                          />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Padding</label>
                      <Input 
                        value={selectedElement.style?.padding || ''} 
                        onChange={(e) => updateStyle(selectedElement.id, 'padding', e.target.value)}
                        className="h-8 text-xs bg-muted/10"
                        placeholder="e.g. 20"
                      />
                    </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

function SectionTitle({ title, icon }: { title: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-4 border-b border-border/30 pb-2">
      <div className="p-1 rounded bg-muted/50">{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{title}</span>
    </div>
  );
}

function LayerItem({ element, selectedId, onSelect, depth }: { element: MobileComponent, selectedId: string | null, onSelect: (id: string) => void, depth: number }) {
  const isSelected = selectedId === element.id;
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = element.children && element.children.length > 0;

  return (
    <div className="space-y-0.5">
      <div 
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-xs transition-all",
          isSelected ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-muted/50"
        )}
        style={{ paddingLeft: `${(depth * 16) + 12}px` }}
        onClick={() => onSelect(element.id)}
      >
        {hasChildren ? (
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
            {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        ) : <div className="w-3" />}
        <Box className={cn("w-3.5 h-3.5", isSelected ? "text-primary-foreground" : "text-primary opacity-60")} />
        <span className="truncate font-medium">{element.type}</span>
      </div>
      {hasChildren && isOpen && (
        <div className="mt-0.5">
          {element.children!.map(child => (
            <LayerItem key={child.id} element={child} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function MobileRenderer({ component, selectedId, onSelect }: { component: MobileComponent, selectedId: string | null, onSelect: (e: React.MouseEvent, id: string) => void }) {
  const isSelected = selectedId === component.id;
  
  // Mapping RN types to Web tags for preview
  const tagMap: Record<string, string> = {
    'View': 'div',
    'Text': 'p',
    'TouchableOpacity': 'button',
    'Image': 'img',
    'ScrollView': 'div',
    'SafeAreaView': 'div',
    'TextInput': 'input'
  };

  const Tag = (tagMap[component.type] || 'div') as any;
  const style: any = { 
    display: 'flex', 
    flexDirection: 'column', 
    ...component.style,
    color: component.style?.color || 'white'
  };

  if (component.type === 'Image') {
    return (
      <img
        className={cn(isSelected ? "selected-element" : "hover-element")}
        style={{ ...style, objectFit: 'cover' }}
        src={component.src}
        onClick={(e: React.MouseEvent) => onSelect(e, component.id)}
      />
    );
  }

  return (
    <Tag
      className={cn(
        isSelected ? "selected-element" : "hover-element",
        "transition-all duration-200"
      )}
      style={style}
      onClick={(e: React.MouseEvent) => onSelect(e, component.id)}
    >
      {component.text}
      {component.children && component.children.map(child => (
        <MobileRenderer key={child.id} component={child} selectedId={selectedId} onSelect={onSelect} />
      ))}
    </Tag>
  );
}
