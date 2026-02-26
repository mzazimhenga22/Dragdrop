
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
  MonitorSmartphone,
  RotateCw,
  Search,
  Settings,
  Grid,
  History,
  Terminal,
  QrCode,
  Link as LinkIcon,
  Ghost,
  EyeOff,
  Lock,
  Unlock,
  Maximize2,
  Moon,
  Sun
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// Interfaces
interface MobileComponent {
  id: string;
  type: string;
  text?: string;
  src?: string;
  style?: Record<string, any>;
  children?: MobileComponent[];
  isVisible?: boolean;
  isLocked?: boolean;
  navigationLink?: string; // ID of the target screen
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
  platform: 'apple' | 'android' | 'tablet';
  width: number;
  height: number;
}

const DEVICE_PRESETS: DevicePreset[] = [
  { id: 'iphone-15', name: 'iPhone 15', platform: 'apple', width: 375, height: 812 },
  { id: 'iphone-15-max', name: '15 Pro Max', platform: 'apple', width: 430, height: 932 },
  { id: 'pixel-8', name: 'Pixel 8', platform: 'android', width: 412, height: 915 },
  { id: 's24-ultra', name: 'S24 Ultra', platform: 'android', width: 450, height: 980 },
  { id: 'ipad-mini', name: 'iPad Mini', platform: 'apple', width: 768, height: 1024 },
  { id: 'pixel-tablet', name: 'Pixel Tablet', platform: 'android', width: 800, height: 1280 },
];

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  
  // Project State
  const [screens, setScreens] = useState<Screen[]>([]);
  const [activeScreenId, setActiveScreenId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [projectTheme, setProjectTheme] = useState({
    primary: '#D54AF7',
    background: '#121014',
    accent: '#5538E0'
  });
  
  // UI State
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview'>('design');
  const [sidebarTab, setSidebarTab] = useState<'ai' | 'files' | 'layers' | 'theme'>('ai');
  const [atomSearch, setAtomSearch] = useState('');

  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  const activeScreen = useMemo(() => 
    screens.find(s => s.id === activeScreenId) || null
  , [screens, activeScreenId]);

  // Recursively add metadata to generated components
  const sanitizeLayout = (items: any[]): MobileComponent[] => {
    return items.map((item) => ({
      ...item,
      id: item.id || Math.random().toString(36).substr(2, 9),
      isVisible: true,
      isLocked: false,
      children: item.children ? sanitizeLayout(item.children) : [],
    }));
  };

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-9), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setForgeLogs([]);
    addLog("Initiating Gemini 2.5 Flash...");
    addLog("Analyzing UI hierarchy...");
    
    try {
      const result = await generateProjectFromPrompt({ prompt });
      addLog("Mapping React Native navigation...");
      
      const newScreens: Screen[] = result.screens.map(s => ({
        id: Math.random().toString(36).substr(2, 9),
        name: s.name,
        fileName: s.fileName,
        layout: sanitizeLayout(s.layout)
      }));

      setScreens(newScreens);
      setActiveScreenId(newScreens[0].id);
      setProjectName(result.projectName);
      setSidebarTab('files');
      
      addLog("Project forged successfully.");
      toast({ title: "Forge Success", description: `Project "${result.projectName}" forged with ${newScreens.length} screens.` });
    } catch (err) {
      console.error(err);
      addLog("ERROR: Gemini failed to map geometry.");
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
      isVisible: true,
      isLocked: false,
      children: []
    };
    setScreens(prev => prev.map(screen => {
      if (screen.id !== activeScreenId) return screen;
      return { ...screen, layout: [...screen.layout, newEl] };
    }));
    setSelectedElementId(newEl.id);
  };

  const generateTsx = (screen: Screen): string => {
    const serializeRN = (elements: MobileComponent[]): string => {
      return elements.filter(el => el.isVisible).map(el => {
        const styleName = `style_${el.id}`;
        let propsStr = ` style={styles.${styleName}}`;
        if (el.src) propsStr += ` source={{ uri: '${el.src}' }}`;
        if (el.type === 'TextInput') propsStr += ` placeholder="${el.text || ''}" placeholderTextColor="rgba(255,255,255,0.4)"`;
        if (el.navigationLink) {
          const target = screens.find(s => s.id === el.navigationLink);
          if (target) propsStr += ` onPress={() => navigation.navigate('${target.name}')}`;
        }
        
        const childrenStr = el.children && el.children.length > 0 
          ? `\n${serializeRN(el.children)}` 
          : (el.type === 'Text' ? (el.text || '') : '');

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
    }))).filter(t => !['Camera', 'Video', 'LinearGradient'].includes(t));

    const hasCamera = screen.layout.some(e => e.type === 'Camera');
    const hasVideo = screen.layout.some(e => e.type === 'Video');
    const hasGradient = screen.layout.some(e => e.type === 'LinearGradient');

    return `import React from 'react';
import { StyleSheet, ${types.join(', ')}, SafeAreaView, ScrollView } from 'react-native';
${hasCamera ? "import { Camera } from 'expo-camera';" : ""}
${hasVideo ? "import { Video } from 'expo-av';" : ""}
${hasGradient ? "import { LinearGradient } from 'expo-linear-gradient';" : ""}

const ${screen.name}: React.FC<any> = ({ navigation }) => {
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
    backgroundColor: '${projectTheme.background}',
  },
  scrollContent: {
    paddingBottom: 40,
  },
${serializeStyles(screen.layout)}
});

export default ${screen.name};`;
  };

  const handleExport = () => {
    const fullProject = screens.map(s => `// FILE: ${s.fileName}\n${generateTsx(s)}`).join('\n\n');
    navigator.clipboard.writeText(fullProject);
    toast({ title: "Export Ready", description: "Expo project bundle copied to clipboard." });
  };

  const projectAtoms = [
    { name: 'Row', icon: <Rows className="w-3.5 h-3.5" />, type: 'View', style: { flexDirection: 'row', alignItems: 'center', gap: 12 } },
    { name: 'Column', icon: <Columns className="w-3.5 h-3.5" />, type: 'View', style: { flexDirection: 'column', gap: 12 } },
    { name: 'Card', icon: <CreditCard className="w-3.5 h-3.5" />, type: 'View', style: { backgroundColor: '#1E1B24', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 } },
    { name: 'Text', icon: <Type className="w-3.5 h-3.5" />, type: 'Text', text: 'New Text', style: { color: '#ffffff', fontSize: 16 } },
    { name: 'Headline', icon: <Type className="w-3.5 h-3.5" />, type: 'Text', text: 'New Headline', style: { color: '#ffffff', fontSize: 24, fontWeight: 'bold' } },
    { name: 'Button', icon: <MousePointer2 className="w-3.5 h-3.5" />, type: 'TouchableOpacity', style: { backgroundColor: projectTheme.primary, padding: 14, borderRadius: 12, alignItems: 'center' }, text: 'Action Button' },
    { name: 'Image', icon: <ImageIcon className="w-3.5 h-3.5" />, type: 'Image', src: PlaceHolderImages[0].imageUrl, style: { height: 200, width: '100%', borderRadius: 12 } },
    { name: 'Input', icon: <Type className="w-3.5 h-3.5" />, type: 'TextInput', text: 'Placeholder...', style: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 12, color: '#fff' } },
    { name: 'Gradient', icon: <Palette className="w-3.5 h-3.5" />, type: 'LinearGradient', style: { height: 100, width: '100%', borderRadius: 12 } },
    { name: 'Camera', icon: <CameraIcon className="w-3.5 h-3.5" />, type: 'Camera', style: { height: 300, width: '100%' } },
    { name: 'Video', icon: <VideoIcon className="w-3.5 h-3.5" />, type: 'Video', style: { height: 250, width: '100%' } },
    { name: 'Skeleton', icon: <Ghost className="w-3.5 h-3.5" />, type: 'View', style: { height: 20, width: '60%', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4 } },
  ];

  const filteredAtoms = projectAtoms.filter(a => a.name.toLowerCase().includes(atomSearch.toLowerCase()));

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
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2">{projectName}</span>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Gemini 2.5 Flash</span>
            </div>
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
          <Button 
            variant={viewTab === 'overview' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-4 rounded-lg text-xs", viewTab === 'overview' && "bg-card shadow-sm")}
            onClick={() => setViewTab('overview')}
          >
            <Grid className="h-3.5 w-3.5 mr-2" /> Overview
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="h-9 px-3 rounded-lg"><QrCode className="w-4 h-4 mr-2" /> Preview</Button>
          <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export project
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-[280px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b border-border/50 h-12">
            {[
              { id: 'ai', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'files', icon: <FolderOpen className="w-3.5 h-3.5" /> },
              { id: 'layers', icon: <Layout className="w-3.5 h-3.5" /> },
              { id: 'theme', icon: <Settings className="w-3.5 h-3.5" /> }
            ].map(tab => (
              <Button 
                key={tab.id}
                variant="ghost" 
                size="sm" 
                onClick={() => setSidebarTab(tab.id as any)} 
                className={cn("h-10 w-full rounded-none transition-all", sidebarTab === tab.id && "text-primary border-b-2 border-primary bg-primary/5")}
              >
                {tab.icon}
              </Button>
            ))}
          </div>

          <ScrollArea className="flex-1">
            {sidebarTab === 'ai' && (
              <div className="p-4 space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Generate Vision</label>
                  <Textarea 
                    placeholder="e.g. A high-end social media app for photographers..." 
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
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Expo Atoms</label>
                    <div className="relative w-24">
                      <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 opacity-40" />
                      <input className="w-full bg-muted/20 border-0 rounded text-[10px] pl-5 h-6 focus:ring-1 ring-primary/30" placeholder="Find..." value={atomSearch} onChange={(e) => setAtomSearch(e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredAtoms.map(item => (
                      <button 
                        key={item.name} 
                        onClick={() => addElement(item.type, item)}
                        className="flex items-center gap-2 p-2 rounded-lg border border-border/50 bg-muted/5 hover:bg-muted/10 transition-all text-[10px] font-bold uppercase tracking-tight group"
                      >
                        <span className="text-primary group-hover:scale-110 transition-transform">{item.icon}</span>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border/30">
                  <div className="flex items-center gap-2 text-muted-foreground mb-3">
                    <Terminal className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Forge Log</span>
                  </div>
                  <div className="bg-black/40 rounded-lg p-3 font-mono text-[9px] text-primary/60 min-h-[120px] space-y-1">
                    {forgeLogs.map((log, i) => <div key={i}>{log}</div>)}
                    {isGenerating && <div className="animate-pulse">_</div>}
                  </div>
                </div>
              </div>
            )}

            {sidebarTab === 'files' && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <FolderOpen className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Screens</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto" onClick={() => {
                    const id = Math.random().toString(36).substr(2, 9);
                    setScreens(prev => [...prev, { id, name: `NewScreen${prev.length + 1}`, fileName: `NewScreen${prev.length + 1}.tsx`, layout: [] }]);
                    setActiveScreenId(id);
                  }}><Plus className="w-3 h-3" /></Button>
                </div>
                {screens.map(screen => (
                  <div 
                    key={screen.id}
                    onClick={() => setActiveScreenId(screen.id)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all border border-transparent",
                      activeScreenId === screen.id ? "bg-primary/10 border-primary/20 text-primary" : "hover:bg-muted/20"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <FileCode className="w-4 h-4 opacity-60" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold">{screen.name}</span>
                        <span className="text-[9px] opacity-50">{screen.fileName}</span>
                      </div>
                    </div>
                    {activeScreenId === screen.id && (
                      <Button variant="ghost" size="icon" className="h-5 w-5 hover:text-destructive" onClick={(e) => {
                        e.stopPropagation();
                        setScreens(prev => prev.filter(s => s.id !== screen.id));
                      }}><Trash2 className="w-3 h-3" /></Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {sidebarTab === 'layers' && (
              <div className="p-2">
                {activeScreen ? (
                  activeScreen.layout.map(el => (
                    <LayerItem 
                      key={el.id} 
                      element={el} 
                      selectedId={selectedElementId} 
                      onSelect={setSelectedElementId} 
                      onToggleVisibility={(id, val) => updateElement(activeScreen.id, id, { isVisible: val })}
                      onToggleLock={(id, val) => updateElement(activeScreen.id, id, { isLocked: val })}
                      depth={0} 
                    />
                  ))
                ) : (
                  <p className="text-center text-[10px] opacity-30 mt-10 uppercase font-bold tracking-widest">No screen selected</p>
                )}
              </div>
            )}

            {sidebarTab === 'theme' && (
              <div className="p-5 space-y-6">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Global Styles</label>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase opacity-50">
                      <span>Primary Brand</span>
                      <span className="font-mono">{projectTheme.primary}</span>
                    </div>
                    <div className="flex gap-2">
                      <input type="color" className="w-10 h-10 bg-transparent cursor-pointer rounded-lg border border-border" value={projectTheme.primary} onChange={(e) => setProjectTheme(prev => ({ ...prev, primary: e.target.value }))} />
                      <Input className="h-10 bg-muted/20 text-xs" value={projectTheme.primary} onChange={(e) => setProjectTheme(prev => ({ ...prev, primary: e.target.value }))} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase opacity-50">
                      <span>Canvas Background</span>
                      <span className="font-mono">{projectTheme.background}</span>
                    </div>
                    <div className="flex gap-2">
                      <input type="color" className="w-10 h-10 bg-transparent cursor-pointer rounded-lg border border-border" value={projectTheme.background} onChange={(e) => setProjectTheme(prev => ({ ...prev, background: e.target.value }))} />
                      <Input className="h-10 bg-muted/20 text-xs" value={projectTheme.background} onChange={(e) => setProjectTheme(prev => ({ ...prev, background: e.target.value }))} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </aside>

        {/* Main Viewport Area */}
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
               <Separator orientation="vertical" className="h-4 mx-2" />
               <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setIsLandscape(!isLandscape)}>
                 <RotateCw className={cn("w-3 h-3 transition-transform", isLandscape && "rotate-90")} />
               </Button>
             </div>
             <div className="flex items-center gap-4 text-[10px] font-mono opacity-40">
                {currentDevice.width} x {currentDevice.height} {isLandscape ? '(Landscape)' : ''}
             </div>
          </div>

          <div className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid">
            {viewTab === 'design' && (
              <div 
                className="bg-[#121014] shadow-[0_0_100px_rgba(0,0,0,0.5)] transition-all duration-500 rounded-[40px] border-[12px] border-[#333] relative overflow-hidden"
                style={{ width: currentDevice.width, minHeight: currentDevice.height, backgroundColor: projectTheme.background }}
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
                       <p className="text-[10px] font-bold uppercase tracking-widest">Select a screen to design</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {viewTab === 'code' && (
              <div className="w-full max-w-4xl h-full bg-[#121014] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
                <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 justify-between">
                   <div className="flex items-center gap-2">
                     <FileCode className="w-3 h-3 text-primary" />
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{activeScreen?.fileName || 'App.tsx'}</span>
                   </div>
                   <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={() => {
                     if (activeScreen) {
                        navigator.clipboard.writeText(generateTsx(activeScreen));
                        toast({ title: "Copied", description: "TypeScript code copied to clipboard." });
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

            {viewTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 w-full max-w-7xl animate-in fade-in zoom-in duration-500">
                {screens.map(screen => (
                  <div key={screen.id} className="space-y-4 group">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{screen.name}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setActiveScreenId(screen.id)}>
                        <Maximize2 className="w-3 h-3" />
                      </Button>
                    </div>
                    <div 
                      className="bg-card rounded-[2rem] border-4 border-muted/50 overflow-hidden shadow-xl cursor-pointer hover:border-primary/40 transition-all scale-[0.6] origin-top"
                      style={{ width: 375, height: 812 }}
                      onClick={() => { setActiveScreenId(screen.id); setViewTab('design'); }}
                    >
                      <div className="w-full h-full p-8 pointer-events-none">
                        {screen.layout.map(comp => (
                          <MobileRenderer key={comp.id} component={comp} selectedId={null} onSelect={() => {}} />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  className="h-[480px] border-2 border-dashed border-muted hover:border-primary/40 rounded-[2rem] flex flex-col items-center justify-center gap-4 transition-all hover:bg-muted/5"
                  onClick={() => {
                    const id = Math.random().toString(36).substr(2, 9);
                    setScreens(prev => [...prev, { id, name: `Screen${prev.length + 1}`, fileName: `Screen${prev.length + 1}.tsx`, layout: [] }]);
                  }}
                >
                  <Plus className="w-8 h-8 text-muted" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Add New Screen</span>
                </button>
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
        
        <div className="space-y-2">
          <label className="text-[8px] uppercase opacity-50 font-bold">Navigation Link</label>
          <select 
            className="w-full bg-muted/20 border-border text-[10px] p-2 rounded-lg"
            value={el.navigationLink || ''}
            onChange={(e) => onUpdate(screenId, elementId, { navigationLink: e.target.value || undefined })}
          >
            <option value="">No link</option>
            {screens.map((s: Screen) => (
              <option key={s.id} value={s.id}>Navigate to {s.name}</option>
            ))}
          </select>
        </div>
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

          <div className="space-y-2">
            <label className="text-[8px] uppercase opacity-50 font-bold">Width</label>
            <Input className="h-8 text-xs bg-muted/10" placeholder="e.g. 100% or 200" value={el.style?.width || ''} onChange={(e) => updateStyle('width', e.target.value)} />
          </div>
          
          <div className="space-y-2">
            <label className="text-[8px] uppercase opacity-50 font-bold">Height</label>
            <Input className="h-8 text-xs bg-muted/10" placeholder="e.g. 100% or 200" value={el.style?.height || ''} onChange={(e) => updateStyle('height', e.target.value)} />
          </div>
      </div>
    </div>
  );
}

// Mobile Renderer
function MobileRenderer({ component, selectedId, onSelect }: any) {
  if (!component.isVisible) return null;
  
  const isSelected = selectedId === component.id;
  
  const baseStyle: any = { 
    display: 'flex', 
    flexDirection: 'column', 
    position: 'relative',
    ...component.style 
  };

  if (component.type === 'Image') {
    return (
      <img 
        className={cn(isSelected ? "selected-element" : "hover-element", "object-cover")} 
        style={baseStyle} 
        src={component.src} 
        onClick={(e) => onSelect(e, component.id)} 
      />
    );
  }

  if (component.type === 'Camera' || component.type === 'Video') {
    return (
      <div className={cn(isSelected ? "selected-element" : "hover-element", "bg-black flex items-center justify-center")} style={{ ...baseStyle, minHeight: baseStyle.height || 200 }} onClick={(e) => onSelect(e, component.id)}>
         {component.type === 'Camera' ? <CameraIcon className="text-white/20 w-8 h-8" /> : <VideoIcon className="text-white/20 w-8 h-8" />}
         <span className="absolute bottom-2 right-2 text-[8px] uppercase font-bold text-white/40">{component.type} Module</span>
      </div>
    );
  }

  if (component.type === 'LinearGradient') {
    return (
      <div 
        className={cn(isSelected ? "selected-element" : "hover-element", "bg-gradient-to-br from-primary/40 to-secondary/40")} 
        style={baseStyle} 
        onClick={(e) => onSelect(e, component.id)}
      >
        {component.children?.map((child: any) => <MobileRenderer key={child.id} component={child} selectedId={selectedId} onSelect={onSelect} />)}
      </div>
    );
  }

  if (component.type === 'TextInput') {
    return (
      <input 
        readOnly 
        className={cn(isSelected ? "selected-element" : "hover-element", "bg-white/5 border border-white/10 px-3 py-2 rounded-lg text-white")} 
        style={baseStyle} 
        value={component.text} 
        onClick={(e) => onSelect(e, component.id)} 
      />
    );
  }

  // Map RN components to standard HTML tags for preview
  const tagMap: Record<string, string> = {
    'View': 'div', 'Text': 'p', 'TouchableOpacity': 'button', 'ScrollView': 'div'
  };
  const Tag = (tagMap[component.type] || 'div') as any;

  return (
    <Tag className={cn(isSelected ? "selected-element" : "hover-element")} style={baseStyle} onClick={(e: any) => onSelect(e, component.id)}>
      {component.type === 'Text' && component.text}
      {component.children?.map((child: any) => <MobileRenderer key={child.id} component={child} selectedId={selectedId} onSelect={onSelect} />)}
      {component.navigationLink && (
        <div className="absolute top-1 right-1"><LinkIcon className="w-2 h-2 text-primary opacity-50" /></div>
      )}
    </Tag>
  );
}

// Layer Item
function LayerItem({ element, selectedId, onSelect, onToggleVisibility, onToggleLock, depth }: any) {
  const isSelected = selectedId === element.id;
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = element.children && element.children.length > 0;

  return (
    <div className="space-y-0.5 group">
      <div 
        className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-[10px] font-bold transition-all", isSelected ? "bg-primary text-white" : "hover:bg-muted/50")}
        style={{ paddingLeft: `${(depth * 16) + 12}px` }}
        onClick={() => onSelect(element.id)}
      >
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {hasChildren && (
            <button onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
              {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
          )}
          <Box className="w-3 h-3 opacity-50 shrink-0" />
          <span className="truncate">{element.type}</span>
        </div>
        
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            className={cn("p-1 rounded hover:bg-black/20", !element.isVisible && "text-primary opacity-100")}
            onClick={(e) => { e.stopPropagation(); onToggleVisibility(element.id, !element.isVisible); }}
          >
            {element.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
          </button>
          <button 
            className={cn("p-1 rounded hover:bg-black/20", element.isLocked && "text-primary opacity-100")}
            onClick={(e) => { e.stopPropagation(); onToggleLock(element.id, !element.isLocked); }}
          >
            {element.isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
          </button>
        </div>
      </div>
      {hasChildren && isOpen && (
        <div className="mt-0.5">
          {element.children.map((child: any) => (
            <LayerItem 
              key={child.id} 
              element={child} 
              selectedId={selectedId} 
              onSelect={onSelect} 
              onToggleVisibility={onToggleVisibility}
              onToggleLock={onToggleLock}
              depth={depth + 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
