"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  MousePointer2,
  Type,
  Palette,
  Trash2,
  Box,
  Eye,
  Code2,
  ChevronRight,
  ChevronDown,
  Zap,
  Smartphone as PhoneIcon,
  Image as ImageIcon,
  Square,
  Wand2,
  Camera as CameraIcon,
  Video as VideoIcon,
  Plus,
  Tablet,
  Layout,
  Rows,
  Columns,
  CreditCard,
  Apple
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
  style?: Record<string, any>;
  children?: MobileComponent[];
}

interface DevicePreset {
  id: string;
  name: string;
  platform: 'apple' | 'android';
  width: number;
  height: number;
  icon: any;
}

const DEVICE_PRESETS: DevicePreset[] = [
  { id: 'iphone-15', name: 'iPhone 15', platform: 'apple', width: 375, height: 812, icon: PhoneIcon },
  { id: 'iphone-15-max', name: '15 Pro Max', platform: 'apple', width: 430, height: 932, icon: PhoneIcon },
  { id: 'ipad-mini', name: 'iPad Mini', platform: 'apple', width: 576, height: 812, icon: Tablet },
  { id: 'pixel-8', name: 'Pixel 8', platform: 'android', width: 412, height: 915, icon: PhoneIcon },
  { id: 's24-ultra', name: 'S24 Ultra', platform: 'android', width: 384, height: 854, icon: PhoneIcon },
  { id: 'pixel-tablet', name: 'Pixel Tablet', platform: 'android', width: 800, height: 500, icon: Tablet },
];

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [layout, setLayout] = useState<MobileComponent[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [viewTab, setViewTab] = useState<'design' | 'code'>('design');
  
  const currentDevice = useMemo(() => 
    DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0]
  , [selectedDeviceId]);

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
      toast({ variant: "destructive", title: "Forge Failed", description: "Gemini couldn't process this prompt." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async () => {
    if (!refinePrompt.trim() || layout.length === 0) return;
    setIsRefining(true);
    try {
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
      toast({ title: "Refinement Success", description: "Layout updated by Gemini." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Refine Failed", description: "Refinement failed." });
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

  const addElement = (type: string, defaults: Partial<MobileComponent> = {}) => {
    const newElement: MobileComponent = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      style: { 
        padding: 16, 
        backgroundColor: type === 'View' ? 'transparent' : (type === 'Text' ? 'transparent' : '#222'),
        color: type === 'Text' ? '#fff' : undefined,
        ...defaults.style 
      },
      text: defaults.text,
      src: defaults.src,
      children: [],
    };

    if (selectedElementId) {
      const addToSelected = (elements: MobileComponent[]): MobileComponent[] => {
        return elements.map(el => {
          if (el.id === selectedElementId) {
            return { ...el, children: [...(el.children || []), newElement] };
          }
          if (el.children) return { ...el, children: addToSelected(el.children) };
          return el;
        });
      };
      setLayout(addToSelected(layout));
    } else {
      setLayout([...layout, newElement]);
    }
    setSelectedElementId(newElement.id);
    toast({ title: `Added ${type}`, description: `New ${type} atom added to canvas.` });
  };

  const updateStyle = (id: string, styleKey: string, value: any) => {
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

  const generatedCode = useMemo(() => {
    const serializeRN = (elements: MobileComponent[]): string => {
      return elements.map(el => {
        const styleName = el.id.replace(/[0-9]/g, 'a');
        let propsStr = ` style={styles.${styleName}}`;
        if (el.src) propsStr += ` source={{ uri: '${el.src}' }}`;
        
        const childrenStr = el.children && el.children.length > 0 
          ? `\n${serializeRN(el.children)}` 
          : (el.text || '');

        return `      <${el.type}${propsStr}>${childrenStr}</${el.type}>`;
      }).join('\n');
    };

    const serializeStyles = (elements: MobileComponent[]): string => {
      return elements.map(el => {
        let res = `  ${el.id.replace(/[0-9]/g, 'a')}: ${JSON.stringify(el.style || {}, null, 4)},`;
        if (el.children) res += '\n' + serializeStyles(el.children);
        return res;
      }).join('\n');
    };

    const hasCamera = layout.some(e => e.type === 'Camera');
    const hasVideo = layout.some(e => e.type === 'Video');
    const nativeImports = Array.from(new Set(layout.map(c => c.type))).filter(t => !['Camera', 'Video'].includes(t));

    return `import React from 'react';
import { StyleSheet, ${nativeImports.join(', ')}, SafeAreaView, ScrollView } from 'react-native';
${hasCamera ? "import { Camera } from 'expo-camera';" : ""}
${hasVideo ? "import { Video } from 'expo-av';" : ""}

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
${serializeRN(layout)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121014',
  },
  scrollContent: {
    paddingBottom: 40,
  },
${serializeStyles(layout)}
});`;
  }, [layout]);

  const handleExport = () => {
    const blob = new Blob([generatedCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'App.js';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Expo App Exported", description: "App.js ready for your project." });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden">
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 pr-4 border-r border-border/50">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
               <Zap className="w-5 h-5 text-white fill-white" />
             </div>
             <span className="font-bold text-sm tracking-tight hidden lg:block uppercase">Forge Mobile</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Gemini Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
          <Button 
            variant={viewTab === 'design' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-4 rounded-lg text-xs", viewTab === 'design' && "bg-card shadow-sm")}
            onClick={() => setViewTab('design')}
          >
            <Eye className="h-3.5 w-3.5 mr-2" /> Design
          </Button>
          <Button 
            variant={viewTab === 'code' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-4 rounded-lg text-xs", viewTab === 'code' && "bg-card shadow-sm")}
            onClick={() => setViewTab('code')}
          >
            <Code2 className="h-3.5 w-3.5 mr-2" /> Code
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export App.js
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0">
          <Tabs defaultValue="ai" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-12 border-b border-border/50 px-2 gap-2">
              <TabsTrigger value="ai" className="text-[10px] font-bold uppercase tracking-widest px-4">AI Forge</TabsTrigger>
              <TabsTrigger value="layers" className="text-[10px] font-bold uppercase tracking-widest px-4">Layers</TabsTrigger>
            </TabsList>

            <TabsContent value="ai" className="flex-1 flex flex-col p-4 gap-6 overflow-hidden">
              <ScrollArea className="flex-1 -mx-4 px-4">
                <div className="space-y-6 pb-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Generate Screen</label>
                    <div className="relative group">
                      <Textarea 
                        placeholder="e.g. A social video app with a vertical scroll of videos and a camera button..." 
                        className="min-h-[120px] resize-none bg-muted/10 border-border/50 text-sm focus:ring-primary/20"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                      />
                      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity rounded-md" />
                    </div>
                    <Button 
                      className="w-full bg-primary hover:bg-primary/90 h-11 font-bold rounded-xl shadow-lg shadow-primary/20" 
                      onClick={handleGenerate}
                      disabled={isGenerating || !prompt}
                    >
                      {isGenerating ? (
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 animate-pulse fill-white" />
                          <span>FORGING...</span>
                        </div>
                      ) : "GENERATE"}
                    </Button>
                  </div>

                  <Separator className="bg-border/30" />

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Iterative Refinement</label>
                    <Textarea 
                      placeholder="e.g. Add a circular profile image in the top right..." 
                      className="min-h-[80px] resize-none bg-muted/10 border-border/50 text-sm"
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
                      {isRefining ? "REFINING..." : "REFINE"}
                    </Button>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-border/30">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Expo Atoms</label>
                      <span className="text-[8px] opacity-40 uppercase font-black">Click to add</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { name: 'Row', icon: <Rows className="w-4 h-4" />, type: 'View', style: { flexDirection: 'row', alignItems: 'center', gap: 12 } },
                        { name: 'Column', icon: <Columns className="w-4 h-4" />, type: 'View', style: { flexDirection: 'column', gap: 12 } },
                        { name: 'Container', icon: <Square className="w-4 h-4" />, type: 'View', style: { padding: 20, backgroundColor: '#1e1e1e', borderRadius: 12 } },
                        { name: 'Text', icon: <Type className="w-4 h-4" />, type: 'Text', text: 'New Text Element' },
                        { name: 'Image', icon: <ImageIcon className="w-4 h-4" />, type: 'Image', src: 'https://picsum.photos/seed/1/400/300', style: { height: 200, width: '100%', borderRadius: 16 } },
                        { name: 'Button', icon: <MousePointer2 className="w-4 h-4" />, type: 'TouchableOpacity', style: { padding: 16, backgroundColor: '#D54AF7', borderRadius: 12, alignItems: 'center' }, text: 'Click Me' },
                        { name: 'Card', icon: <CreditCard className="w-4 h-4" />, type: 'View', style: { padding: 16, backgroundColor: '#222', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#D54AF7' } },
                        { name: 'Camera', icon: <CameraIcon className="w-4 h-4" />, type: 'Camera' },
                      ].map(item => (
                        <button 
                          key={item.name} 
                          onClick={() => addElement(item.type, item)}
                          className="flex flex-col items-center justify-center p-3 rounded-xl border border-border/50 bg-muted/5 hover:bg-muted/10 hover:border-primary/50 transition-all active:scale-95"
                        >
                          <div className="w-8 h-8 rounded-lg bg-muted/10 flex items-center justify-center mb-1 text-primary">
                            {item.icon}
                          </div>
                          <span className="text-[9px] font-bold uppercase tracking-tighter opacity-70">{item.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="layers" className="flex-1 overflow-auto p-2">
              <ScrollArea className="h-full">
                {layout.length > 0 ? (
                  layout.map(el => (
                    <LayerItem key={el.id} element={el} selectedId={selectedElementId} onSelect={setSelectedElementId} depth={0} />
                  ))
                ) : (
                  <div className="p-8 text-center text-xs text-muted-foreground/40 font-bold uppercase tracking-widest mt-20">
                    Canvas is empty
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        <main className="flex-1 bg-[#1A161C] relative overflow-hidden flex flex-col">
          {/* DEVICE PRESET SELECTOR */}
          <div className="h-14 border-b bg-card/50 backdrop-blur-md flex items-center px-4 justify-between shrink-0">
             <div className="flex items-center gap-2">
               <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mr-4">Viewport</span>
               
               <div className="flex bg-muted/30 p-1 rounded-lg border border-white/5 gap-1">
                 {DEVICE_PRESETS.filter(d => d.platform === 'apple').map(device => (
                   <Button 
                    key={device.id} 
                    variant={selectedDeviceId === device.id ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className={cn("h-7 px-2 text-[10px] rounded", selectedDeviceId === device.id && "bg-card shadow-sm text-primary")}
                    onClick={() => setSelectedDeviceId(device.id)}
                   >
                     <Apple className="w-3 h-3 mr-1" /> {device.name}
                   </Button>
                 ))}
               </div>

               <div className="flex bg-muted/30 p-1 rounded-lg border border-white/5 gap-1 ml-2">
                 {DEVICE_PRESETS.filter(d => d.platform === 'android').map(device => (
                   <Button 
                    key={device.id} 
                    variant={selectedDeviceId === device.id ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className={cn("h-7 px-2 text-[10px] rounded", selectedDeviceId === device.id && "bg-card shadow-sm text-primary")}
                    onClick={() => setSelectedDeviceId(device.id)}
                   >
                     <PhoneIcon className="w-3 h-3 mr-1" /> {device.name}
                   </Button>
                 ))}
               </div>
             </div>

             <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono opacity-50">{currentDevice.width} x {currentDevice.height}</span>
                <div className="flex items-center gap-2 text-[10px] text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Live Preview
                </div>
             </div>
          </div>

          <div className="flex-1 relative overflow-auto p-12 canvas-grid flex justify-center items-start">
            {viewTab === 'design' ? (
              <div 
                className={cn(
                  "bg-white shadow-[0_0_100px_rgba(0,0,0,0.5)] transition-all duration-500 origin-top rounded-[40px] border-[12px] border-[#333] relative overflow-hidden",
                )}
                style={{ 
                  width: currentDevice.width, 
                  minHeight: currentDevice.height,
                  borderRadius: currentDevice.platform === 'apple' ? '48px' : '24px'
                }}
                onClick={() => setSelectedElementId(null)}
              >
                {/* Notch Mockup */}
                <div className={cn(
                  "absolute top-0 left-1/2 -translate-x-1/2 bg-[#333] z-50 flex items-center justify-center",
                  currentDevice.platform === 'apple' ? "w-40 h-8 rounded-b-2xl" : "w-24 h-6 rounded-b-xl"
                )}>
                  <div className="w-12 h-1 bg-white/20 rounded-full" />
                </div>

                <div className="relative w-full h-full min-h-[790px] pt-12 text-black overflow-y-auto bg-[#121014] pb-20">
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
                       <p className="text-center text-sm px-10 font-medium">Describe your vision or add atoms to begin forging.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-4xl h-full bg-[#121014] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
                <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 justify-between">
                   <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">App.js Output</span>
                   <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={() => {
                     navigator.clipboard.writeText(generatedCode);
                     toast({ title: "Copied", description: "Code copied to clipboard." });
                   }}>Copy Code</Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                   <pre className="text-xs font-mono text-primary/80 whitespace-pre-wrap leading-relaxed">
                     {generatedCode}
                   </pre>
                </ScrollArea>
              </div>
            )}
          </div>
        </main>

        <aside className="w-[320px] border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b border-border/50 flex items-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Properties</span>
          </div>

          <ScrollArea className="flex-1">
            {!selectedElement ? (
              <div className="p-12 text-center text-sm text-muted-foreground opacity-50 flex flex-col items-center gap-4">
                <Smartphone className="w-10 h-10" />
                <p>Select a native atom to edit</p>
              </div>
            ) : (
              <div className="p-5 space-y-8">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <span className="font-bold text-xs uppercase tracking-widest text-primary">{selectedElement.type}</span>
                     <span className="text-[8px] font-mono opacity-40">#{selectedElement.id}</span>
                   </div>
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteElement(selectedElement.id)}>
                      <Trash2 className="h-4 w-4" />
                   </Button>
                </div>

                <div className="space-y-4">
                  <SectionTitle title="Content" icon={<Type className="w-3 h-3" />} />
                  {selectedElement.text !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Text Value</label>
                      <Textarea 
                        value={selectedElement.text} 
                        onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                        className="text-xs bg-muted/10 min-h-[60px]"
                      />
                    </div>
                  )}
                  {selectedElement.src !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Source URI</label>
                      <Input 
                        value={selectedElement.src} 
                        onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                        className="text-xs bg-muted/10"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                   <SectionTitle title="Style Props" icon={<Palette className="w-3 h-3" />} />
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
                        <label className="text-[10px] text-muted-foreground uppercase font-bold">Text Color</label>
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
                            onChange={(e) => updateStyle(selectedElement.id, 'flex', parseInt(e.target.value) || 0)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="e.g. 1"
                          />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold">Radius</label>
                          <Input 
                            value={selectedElement.style?.borderRadius || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'borderRadius', parseInt(e.target.value) || 0)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="e.g. 20"
                          />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold">Height</label>
                          <Input 
                            value={selectedElement.style?.height || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'height', parseInt(e.target.value) || undefined)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="px"
                          />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold">Width</label>
                          <Input 
                            value={selectedElement.style?.width || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'width', parseInt(e.target.value) || undefined)}
                            className="h-8 text-xs bg-muted/10"
                            placeholder="px"
                          />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold">Gap</label>
                      <Input 
                        value={selectedElement.style?.gap || ''} 
                        onChange={(e) => updateStyle(selectedElement.id, 'gap', parseInt(e.target.value) || 0)}
                        className="h-8 text-xs bg-muted/10"
                        placeholder="px"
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
      <div className="p-1 rounded bg-muted/50 text-primary">{icon}</div>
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
          "flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-xs transition-all group",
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
        <Box className={cn("w-3.5 h-3.5", isSelected ? "text-primary-foreground" : "text-primary opacity-60 group-hover:opacity-100")} />
        <span className="truncate font-medium">{element.type}</span>
        <span className="ml-auto text-[8px] opacity-20 group-hover:opacity-40 font-mono">#{element.id.substr(0, 3)}</span>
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
    'TextInput': 'input',
    'Camera': 'div',
    'Video': 'div'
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

  if (component.type === 'Camera') {
    return (
      <div
        className={cn(isSelected ? "selected-element" : "hover-element", "bg-black flex items-center justify-center")}
        style={{ ...style, minHeight: style.height || 300 }}
        onClick={(e: React.MouseEvent) => onSelect(e, component.id)}
      >
        <div className="flex flex-col items-center gap-2 opacity-40">
           <CameraIcon className="w-10 h-10 text-white" />
           <span className="text-[10px] font-bold uppercase tracking-widest text-white">Expo Camera Module</span>
        </div>
      </div>
    );
  }

  if (component.type === 'Video') {
    return (
      <div
        className={cn(isSelected ? "selected-element" : "hover-element", "bg-black flex items-center justify-center overflow-hidden")}
        style={{ ...style, minHeight: style.height || 200 }}
        onClick={(e: React.MouseEvent) => onSelect(e, component.id)}
      >
        {component.src ? (
          <video src={component.src} className="w-full h-full object-cover" autoPlay muted loop />
        ) : (
          <div className="flex flex-col items-center gap-2 opacity-40">
             <VideoIcon className="w-10 h-10 text-white" />
             <span className="text-[10px] font-bold uppercase tracking-widest text-white">Expo Video Module</span>
          </div>
        )}
      </div>
    );
  }

  if (component.type === 'TextInput') {
    return (
      <input
        readOnly
        className={cn(
          isSelected ? "selected-element" : "hover-element",
          "transition-all duration-200 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm"
        )}
        style={style}
        value={component.text || ""}
        placeholder="Enter text..."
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
