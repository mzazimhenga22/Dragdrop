"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { generateProjectFromPrompt, type GenerateProjectFromPromptOutput } from '@/ai/flows/generate-ui-layout-from-prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Zap, 
  Sparkles, 
  Download, 
  Code2, 
  Eye, 
  Smartphone, 
  Tablet, 
  Apple, 
  Type, 
  Palette, 
  Trash2, 
  Box, 
  ChevronRight, 
  ChevronDown, 
  FileCode, 
  FolderOpen,
  Layout,
  Play,
  Copy,
  Plus,
  Image as ImageIcon,
  Square,
  MousePointer2,
  Rows,
  Columns,
  CreditCard,
  Camera as CameraIcon,
  Video as VideoIcon,
  MonitorSmartphone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Interfaces
interface MobileComponent {
  id: string;
  type: string;
  text?: string;
  src?: string;
  style?: Record<string, any>;
  children?: MobileComponent[];
}

interface Screen {
  id: string;
  name: string;
  fileName: string;
  layout: MobileComponent[];
}

interface DevicePreset {
  id: string;
  name: string;
  platform: 'apple' | 'android';
  width: number;
  height: number;
}

const DEVICE_PRESETS: DevicePreset[] = [
  { id: 'iphone-15', name: 'iPhone 15', platform: 'apple', width: 375, height: 812 },
  { id: 'iphone-15-max', name: '15 Pro Max', platform: 'apple', width: 430, height: 932 },
  { id: 'pixel-8', name: 'Pixel 8', platform: 'android', width: 412, height: 915 },
];

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Project State
  const [screens, setScreens] = useState<Screen[]>([]);
  const [activeScreenId, setActiveScreenId] = useState<string | null>(null);
  const [navigationType, setNavigationType] = useState<'tabs' | 'stack' | 'none'>('none');
  const [projectName, setProjectName] = useState('New Project');
  
  // UI State
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [viewTab, setViewTab] = useState<'design' | 'code'>('design');
  const [sidebarTab, setSidebarTab] = useState<'ai' | 'files' | 'layers'>('ai');

  const currentDevice = useMemo(() => 
    DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0]
  , [selectedDeviceId]);

  const activeScreen = useMemo(() => 
    screens.find(s => s.id === activeScreenId) || null
  , [screens, activeScreenId]);

  // Recursively add IDs to generated components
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
      const result = await generateProjectFromPrompt({ prompt });
      
      const newScreens: Screen[] = result.screens.map(s => ({
        id: Math.random().toString(36).substr(2, 9),
        name: s.name,
        fileName: s.fileName,
        layout: addIds(s.layout)
      }));

      setScreens(newScreens);
      setActiveScreenId(newScreens[0].id);
      setNavigationType(result.navigationType);
      setProjectName(result.projectName);
      setSidebarTab('files');
      
      toast({ title: "Forge Success", description: `Project "${result.projectName}" forged with ${newScreens.length} screens.` });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Forge Failed", description: "Gemini couldn't forge this project." });
    } finally {
      setIsGenerating(false);
    }
  };

  const updateElement = (screenId: string, elementId: string, updates: Partial<MobileComponent>) => {
    setScreens(prev => prev.map(screen => {
      if (screen.id !== screenId) return screen;
      
      const updateRecursive = (elements: MobileComponent[]): MobileComponent[] => {
        return elements.map(el => {
          if (el.id === elementId) return { ...el, ...updates };
          if (el.children) return { ...el, children: updateRecursive(el.children) };
          return el;
        });
      };
      
      return { ...screen, layout: updateRecursive(screen.layout) };
    }));
  };

  const deleteElement = (screenId: string, elementId: string) => {
    setScreens(prev => prev.map(screen => {
      if (screen.id !== screenId) return screen;
      
      const filterRecursive = (elements: MobileComponent[]): MobileComponent[] => {
        return elements
          .filter(el => el.id !== elementId)
          .map(el => ({
            ...el,
            children: el.children ? filterRecursive(el.children) : []
          }));
      };
      
      return { ...screen, layout: filterRecursive(screen.layout) };
    }));
    setSelectedElementId(null);
  };

  const addElement = (type: string, defaults: any = {}) => {
    if (!activeScreenId) return;
    
    const newEl: MobileComponent = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      style: { padding: 16, backgroundColor: 'transparent', ...defaults.style },
      text: defaults.text,
      src: defaults.src,
      children: []
    };

    setScreens(prev => prev.map(screen => {
      if (screen.id !== activeScreenId) return screen;
      return { ...screen, layout: [...screen.layout, newEl] };
    }));
    
    setSelectedElementId(newEl.id);
  };

  // Code Generation logic (TSX)
  const generateTsx = (screen: Screen): string => {
    const serializeRN = (elements: MobileComponent[]): string => {
      return elements.map(el => {
        const styleName = `style_${el.id}`;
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
        let res = `  style_${el.id}: ${JSON.stringify(el.style || {}, null, 4)},`;
        if (el.children) res += '\n' + serializeStyles(el.children);
        return res;
      }).join('\n');
    };

    const types = Array.from(new Set(screen.layout.flatMap(function collect(e): string[] {
      return [e.type, ...(e.children ? e.children.flatMap(collect) : [])];
    }))).filter(t => !['Camera', 'Video'].includes(t));

    const hasCamera = screen.layout.some(e => e.type === 'Camera');
    const hasVideo = screen.layout.some(e => e.type === 'Video');

    return `import React from 'react';
import { StyleSheet, ${types.join(', ')}, SafeAreaView, ScrollView } from 'react-native';
${hasCamera ? "import { Camera } from 'expo-camera';" : ""}
${hasVideo ? "import { Video } from 'expo-av';" : ""}

const ${screen.name}: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
${serializeRN(screen.layout)}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121014',
  },
  scrollContent: {
    paddingBottom: 40,
  },
${serializeStyles(screen.layout)}
});

export default ${screen.name};`;
  };

  const handleExport = () => {
    toast({ title: "Exporting Project", description: "Generating bundle for Expo..." });
    // In a real app, we'd zip these files. For now, we copy the main App logic.
    navigator.clipboard.writeText(screens.map(s => `// FILE: ${s.fileName}\n${generateTsx(s)}`).join('\n\n'));
    toast({ title: "Project Copied", description: "All screen code copied to clipboard." });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 pr-4 border-r border-border/50">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
               <Zap className="w-5 h-5 text-white fill-white" />
             </div>
             <span className="font-bold text-sm tracking-tight hidden lg:block uppercase">Forge Studio</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Gemini 2.5 Flash</span>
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
            <Download className="h-4 w-4 mr-2" /> Export Bundle
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Project Explorer & Layers */}
        <aside className="w-[280px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b border-border/50 h-12">
            <Button variant="ghost" size="sm" onClick={() => setSidebarTab('ai')} className={cn("text-[9px] font-bold uppercase tracking-widest", sidebarTab === 'ai' && "text-primary border-b-2 border-primary rounded-none")}>AI Forge</Button>
            <Button variant="ghost" size="sm" onClick={() => setSidebarTab('files')} className={cn("text-[9px] font-bold uppercase tracking-widest", sidebarTab === 'files' && "text-primary border-b-2 border-primary rounded-none")}>Files</Button>
            <Button variant="ghost" size="sm" onClick={() => setSidebarTab('layers')} className={cn("text-[9px] font-bold uppercase tracking-widest", sidebarTab === 'layers' && "text-primary border-b-2 border-primary rounded-none")}>Layers</Button>
          </div>

          <ScrollArea className="flex-1">
            {sidebarTab === 'ai' && (
              <div className="p-4 space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Generate Project</label>
                  <Textarea 
                    placeholder="e.g. A Netflix clone with home, search and details screens..." 
                    className="min-h-[120px] resize-none bg-muted/10 border-border/50 text-sm focus:ring-primary/20"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90 h-11 font-bold rounded-xl shadow-lg shadow-primary/20" 
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt}
                  >
                    {isGenerating ? "FORGING..." : "GENERATE PROJECT"}
                  </Button>
                </div>

                <div className="space-y-4 pt-4 border-t border-border/30">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Expo Atoms</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { name: 'Row', icon: <Rows className="w-3.5 h-3.5" />, type: 'View', style: { flexDirection: 'row', alignItems: 'center', gap: 12 } },
                      { name: 'Column', icon: <Columns className="w-3.5 h-3.5" />, type: 'View', style: { flexDirection: 'column', gap: 12 } },
                      { name: 'Text', icon: <Type className="w-3.5 h-3.5" />, type: 'Text', text: 'New Text' },
                      { name: 'Image', icon: <ImageIcon className="w-3.5 h-3.5" />, type: 'Image', src: 'https://picsum.photos/seed/1/400/300', style: { height: 200, width: '100%', borderRadius: 12 } },
                      { name: 'Button', icon: <MousePointer2 className="w-3.5 h-3.5" />, type: 'TouchableOpacity', style: { padding: 12, backgroundColor: '#D54AF7', borderRadius: 10, alignItems: 'center' }, text: 'Button' },
                      { name: 'Camera', icon: <CameraIcon className="w-3.5 h-3.5" />, type: 'Camera' },
                      { name: 'Video', icon: <VideoIcon className="w-3.5 h-3.5" />, type: 'Video' },
                    ].map(item => (
                      <button 
                        key={item.name} 
                        onClick={() => addElement(item.type, item)}
                        className="flex items-center gap-2 p-2 rounded-lg border border-border/50 bg-muted/5 hover:bg-muted/10 transition-all text-[10px] font-bold uppercase tracking-tight"
                      >
                        <span className="text-primary">{item.icon}</span>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {sidebarTab === 'files' && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <FolderOpen className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{projectName}</span>
                </div>
                {screens.map(screen => (
                  <div 
                    key={screen.id}
                    onClick={() => setActiveScreenId(screen.id)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all border border-transparent",
                      activeScreenId === screen.id ? "bg-primary/10 border-primary/20 text-primary" : "hover:bg-muted/20"
                    )}
                  >
                    <FileCode className="w-4 h-4 opacity-60" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{screen.name}</span>
                      <span className="text-[9px] opacity-50">{screen.fileName}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sidebarTab === 'layers' && (
              <div className="p-2">
                {activeScreen ? (
                  activeScreen.layout.map(el => (
                    <LayerItem key={el.id} element={el} selectedId={selectedElementId} onSelect={setSelectedElementId} depth={0} />
                  ))
                ) : (
                  <p className="text-center text-[10px] opacity-30 mt-10">No screen selected</p>
                )}
              </div>
            )}
          </ScrollArea>
        </aside>

        {/* Main Canvas */}
        <main className="flex-1 bg-[#161418] relative overflow-hidden flex flex-col">
          <div className="h-12 border-b bg-card/50 backdrop-blur-md flex items-center px-4 justify-between shrink-0">
             <div className="flex items-center gap-2">
               <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mr-4">Viewport</span>
               {DEVICE_PRESETS.map(device => (
                 <Button 
                    key={device.id} 
                    variant={selectedDeviceId === device.id ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className={cn("h-7 px-2 text-[10px] rounded", selectedDeviceId === device.id && "bg-card shadow-sm text-primary")}
                    onClick={() => setSelectedDeviceId(device.id)}
                 >
                   {device.platform === 'apple' ? <Apple className="w-3 h-3 mr-1" /> : <Smartphone className="w-3 h-3 mr-1" />}
                   {device.name}
                 </Button>
               ))}
             </div>
             <div className="flex items-center gap-4 text-[10px] font-mono opacity-40">
                {currentDevice.width} x {currentDevice.height}
             </div>
          </div>

          <div className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid">
            {viewTab === 'design' ? (
              <div 
                className="bg-[#121014] shadow-[0_0_100px_rgba(0,0,0,0.5)] transition-all duration-500 rounded-[40px] border-[12px] border-[#333] relative overflow-hidden"
                style={{ width: currentDevice.width, minHeight: currentDevice.height }}
                onClick={() => setSelectedElementId(null)}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#333] rounded-b-2xl z-50 flex items-center justify-center">
                  <div className="w-12 h-1 bg-white/10 rounded-full" />
                </div>

                <div className="relative w-full h-full min-h-[790px] pt-12 pb-20 overflow-y-auto">
                  {activeScreen ? (
                    activeScreen.layout.map(comp => (
                      <MobileRenderer 
                        key={comp.id} 
                        component={comp} 
                        selectedId={selectedElementId} 
                        onSelect={(e, id) => { e.stopPropagation(); setSelectedElementId(id); }} 
                      />
                    ))
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/30 gap-4">
                       <MonitorSmartphone className="w-12 h-12" />
                       <p className="text-[10px] font-bold uppercase tracking-widest">Select a screen to preview</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-4xl h-full bg-[#121014] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
                <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 justify-between">
                   <div className="flex items-center gap-2">
                     <FileCode className="w-3 h-3 text-primary" />
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{activeScreen?.fileName || 'App.tsx'}</span>
                   </div>
                   <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={() => {
                     if (activeScreen) {
                        navigator.clipboard.writeText(generateTsx(activeScreen));
                        toast({ title: "Copied", description: "TSX code copied to clipboard." });
                     }
                   }}>Copy Code</Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                   <pre className="text-xs font-mono text-primary/80 whitespace-pre-wrap leading-relaxed">
                     {activeScreen ? generateTsx(activeScreen) : '// Select a screen to view code'}
                   </pre>
                </ScrollArea>
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar: Properties */}
        <aside className="w-[300px] border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b border-border/50 flex items-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Properties</span>
          </div>

          <ScrollArea className="flex-1">
            {!selectedElementId || !activeScreen ? (
              <div className="p-12 text-center text-[10px] text-muted-foreground opacity-30 flex flex-col items-center gap-4 uppercase font-bold tracking-widest">
                <Layout className="w-10 h-10" />
                <p>Select an element to edit styles</p>
              </div>
            ) : (
              <PropertyPanel 
                elementId={selectedElementId} 
                screenId={activeScreen.id} 
                screens={screens} 
                onUpdate={updateElement} 
                onDelete={deleteElement}
              />
            )}
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

// Property Panel Component
function PropertyPanel({ elementId, screenId, screens, onUpdate, onDelete }: any) {
  const findElement = (elements: MobileComponent[], id: string): MobileComponent | null => {
    for (const el of elements) {
      if (el.id === id) return el;
      if (el.children) {
        const found = findElement(el.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const screen = screens.find((s: Screen) => s.id === screenId);
  const el = screen ? findElement(screen.layout, elementId) : null;

  if (!el) return null;

  const updateStyle = (key: string, value: any) => {
    onUpdate(screenId, elementId, { style: { ...(el.style || {}), [key]: value } });
  };

  return (
    <div className="p-5 space-y-8">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-2">
           <span className="font-bold text-[10px] uppercase tracking-widest text-primary">{el.type}</span>
           <span className="text-[8px] font-mono opacity-30">#{el.id}</span>
         </div>
         <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => onDelete(screenId, elementId)}>
            <Trash2 className="h-4 w-4" />
         </Button>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-bold uppercase text-muted-foreground">Content</label>
        {el.text !== undefined && (
          <Textarea 
            value={el.text} 
            onChange={(e) => onUpdate(screenId, elementId, { text: e.target.value })}
            className="text-xs bg-muted/10 min-h-[60px]"
          />
        )}
        {el.src !== undefined && (
          <Input 
            value={el.src} 
            onChange={(e) => onUpdate(screenId, elementId, { src: e.target.value })}
            className="text-xs bg-muted/10 h-8"
            placeholder="Source URL"
          />
        )}
      </div>

      <div className="space-y-6">
          <label className="text-[10px] font-bold uppercase text-muted-foreground">Styles</label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Background</label>
              <input type="color" className="w-full h-8 bg-transparent cursor-pointer rounded" value={el.style?.backgroundColor || '#000000'} onChange={(e) => updateStyle('backgroundColor', e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Text Color</label>
              <input type="color" className="w-full h-8 bg-transparent cursor-pointer rounded" value={el.style?.color || '#ffffff'} onChange={(e) => updateStyle('color', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Padding</label>
              <Input type="number" className="h-8 text-xs bg-muted/10" value={el.style?.padding || ''} onChange={(e) => updateStyle('padding', parseInt(e.target.value))} />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Radius</label>
              <Input type="number" className="h-8 text-xs bg-muted/10" value={el.style?.borderRadius || ''} onChange={(e) => updateStyle('borderRadius', parseInt(e.target.value))} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Flex</label>
              <Input type="number" className="h-8 text-xs bg-muted/10" value={el.style?.flex || ''} onChange={(e) => updateStyle('flex', parseInt(e.target.value))} />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] uppercase opacity-50 font-bold">Gap</label>
              <Input type="number" className="h-8 text-xs bg-muted/10" value={el.style?.gap || ''} onChange={(e) => updateStyle('gap', parseInt(e.target.value))} />
            </div>
          </div>
      </div>
    </div>
  );
}

// Mobile Renderer
function MobileRenderer({ component, selectedId, onSelect }: any) {
  const isSelected = selectedId === component.id;
  const tagMap: Record<string, string> = {
    'View': 'div', 'Text': 'p', 'TouchableOpacity': 'button', 'Image': 'img', 'ScrollView': 'div', 'TextInput': 'input', 'Camera': 'div', 'Video': 'div'
  };

  const Tag = (tagMap[component.type] || 'div') as any;
  const style: any = { display: 'flex', flexDirection: 'column', ...component.style };

  if (component.type === 'Image') {
    return <img className={cn(isSelected ? "selected-element" : "hover-element", "object-cover")} style={style} src={component.src} onClick={(e) => onSelect(e, component.id)} />;
  }

  if (component.type === 'Camera' || component.type === 'Video') {
    return (
      <div className={cn(isSelected ? "selected-element" : "hover-element", "bg-black flex items-center justify-center")} style={{ ...style, minHeight: style.height || 200 }} onClick={(e) => onSelect(e, component.id)}>
         {component.type === 'Camera' ? <CameraIcon className="text-white/20 w-8 h-8" /> : <VideoIcon className="text-white/20 w-8 h-8" />}
      </div>
    );
  }

  if (component.type === 'TextInput') {
    return <input readOnly className={cn(isSelected ? "selected-element" : "hover-element", "bg-white/5 border border-white/10 px-3 py-2 rounded-lg text-white")} style={style} value={component.text} onClick={(e) => onSelect(e, component.id)} />;
  }

  return (
    <Tag className={cn(isSelected ? "selected-element" : "hover-element")} style={style} onClick={(e: any) => onSelect(e, component.id)}>
      {component.text}
      {component.children?.map((child: any) => <MobileRenderer key={child.id} component={child} selectedId={selectedId} onSelect={onSelect} />)}
    </Tag>
  );
}

// Layer Item
function LayerItem({ element, selectedId, onSelect, depth }: any) {
  const isSelected = selectedId === element.id;
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = element.children && element.children.length > 0;

  return (
    <div className="space-y-0.5">
      <div 
        className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-[10px] font-bold transition-all", isSelected ? "bg-primary text-white" : "hover:bg-muted/50")}
        style={{ paddingLeft: `${(depth * 16) + 12}px` }}
        onClick={() => onSelect(element.id)}
      >
        {hasChildren && (
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
            {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        )}
        <Box className="w-3 h-3 opacity-50" />
        <span className="truncate">{element.type}</span>
      </div>
      {hasChildren && isOpen && (
        <div className="mt-0.5">
          {element.children.map((child: any) => <LayerItem key={child.id} element={child} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />)}
        </div>
      )}
    </div>
  );
}
