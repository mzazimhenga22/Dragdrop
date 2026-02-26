"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { generateProjectFromPrompt, type GenerateProjectFromPromptOutput } from '@/ai/flows/generate-ui-layout-from-prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Zap, 
  Sparkles, 
  Download, 
  Code2, 
  Eye, 
  Rows,
  CreditCard,
  Camera as CameraIcon,
  Video as VideoIcon,
  MonitorSmartphone,
  RotateCw,
  Settings,
  Grid,
  Github,
  FileType,
  FileJson,
  Layers,
  Cpu,
  FolderOpen,
  FileCode,
  Smartphone,
  Tablet
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Virtual File System Item
interface VFile {
  id: string;
  name: string;
  path: string;
  content: string;
  type: 'screen' | 'config' | 'json' | 'logic';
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
  const [githubUrl, setGithubUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  
  // Virtual Project State
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [files, setFiles] = useState<VFile[]>([
    { id: 'pkg', name: 'package.json', path: 'package.json', type: 'json', content: JSON.stringify({
      name: "new-expo-app",
      version: "1.0.0",
      dependencies: {
        "expo": "~55.0.0",
        "react": "18.3.1",
        "react-native": "0.76.1",
        "expo-status-bar": "~2.0.0",
        "react-navigation": "^6.0.0"
      }
    }, null, 2) },
    { id: 'app-json', name: 'app.json', path: 'app.json', type: 'json', content: JSON.stringify({ expo: { name: "New App", slug: "new-app", version: "1.0.0", sdkVersion: "55.0.0" } }, null, 2) },
    { id: 'ts-cfg', name: 'tsconfig.json', path: 'tsconfig.json', type: 'json', content: JSON.stringify({ extends: "expo/tsconfig.base" }, null, 2) }
  ]);
  const [activeFileId, setActiveFileId] = useState<string | null>('pkg');
  
  // UI State
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview'>('design');
  const [sidebarTab, setSidebarTab] = useState<'ai' | 'files' | 'theme'>('ai');

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  
  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-9), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const updatePackageJson = useCallback((newDeps: Record<string, string>) => {
    setFiles(prev => prev.map(f => {
      if (f.path === 'package.json') {
        try {
          const pkg = JSON.parse(f.content);
          return { ...f, content: JSON.stringify({ 
            ...pkg, 
            dependencies: { ...pkg.dependencies, ...newDeps } 
          }, null, 2) };
        } catch (e) {
          return f;
        }
      }
      return f;
    }));
  }, []);

  const handleGenerate = async (isClone = false) => {
    if (!prompt.trim() && !githubUrl.trim()) return;
    setIsGenerating(true);
    setForgeLogs([]);
    addLog(isClone ? `Cloning from ${githubUrl}...` : "Initiating Gemini 2.5 Flash...");
    addLog("Architecting SDK 55 File Tree...");
    
    try {
      const result = await generateProjectFromPrompt({ 
        prompt: prompt || (isClone ? `Analyze and extend repo: ${githubUrl}` : ''),
        cloneContext: isClone ? githubUrl : undefined
      });
      
      const newFiles: VFile[] = result.files.map(f => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.path.split('/').pop() || f.path,
        path: f.path,
        content: f.content,
        type: f.path.endsWith('.tsx') ? 'screen' : 'logic'
      }));

      setFiles(prev => [...prev.filter(f => ['package.json', 'app.json', 'tsconfig.json'].includes(f.path)), ...newFiles]);
      setProjectName(result.projectName);
      updatePackageJson(result.dependencies);
      
      const firstScreen = newFiles.find(f => f.type === 'screen') || newFiles[0];
      if (firstScreen) setActiveFileId(firstScreen.id);
      
      setSidebarTab('files');
      addLog("Project Forge Complete.");
      toast({ title: "Forge Success", description: `Project "${result.projectName}" generated with ${newFiles.length} files.` });
    } catch (err) {
      console.error(err);
      addLog("ERROR: Project ingestion failed.");
      toast({ variant: "destructive", title: "Forge Failed", description: "Gemini couldn't build this project structure. Please simplify the prompt." });
    } finally {
      setIsGenerating(false);
    }
  };

  const projectAtoms = [
    { name: 'Row', icon: <Rows className="w-3.5 h-3.5" />, dep: {} },
    { name: 'Card', icon: <CreditCard className="w-3.5 h-3.5" />, dep: {} },
    { name: 'Blur View', icon: <Layers className="w-3.5 h-3.5" />, dep: { "expo-blur": "~13.0.0" } },
    { name: 'Video Player', icon: <VideoIcon className="w-3.5 h-3.5" />, dep: { "expo-av": "~15.0.0" } },
    { name: 'Camera', icon: <CameraIcon className="w-3.5 h-3.5" />, dep: { "expo-camera": "~16.0.0" } },
  ];

  const handleAddAtom = (atom: any) => {
    if (Object.keys(atom.dep).length > 0) {
      updatePackageJson(atom.dep);
      addLog(`Added dependency: ${Object.keys(atom.dep).join(', ')}`);
      toast({ title: "Package Updated", description: "Native dependency added to package.json" });
    }
    toast({ title: "Atom Ready", description: `Use Gemini to integrate ${atom.name} into ${activeFile?.name}.` });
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
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2">{projectName}</span>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Expo SDK 55 Engine</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
          <Button variant={viewTab === 'design' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('design')} className={cn("h-8 rounded-lg text-xs", viewTab === 'design' && "bg-card shadow-sm")}><Eye className="h-3.5 w-3.5 mr-2" /> Design</Button>
          <Button variant={viewTab === 'code' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('code')} className={cn("h-8 rounded-lg text-xs", viewTab === 'code' && "bg-card shadow-sm")}><Code2 className="h-3.5 w-3.5 mr-2" /> Code</Button>
          <Button variant={viewTab === 'overview' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewTab('overview')} className={cn("h-8 rounded-lg text-xs", viewTab === 'overview' && "bg-card shadow-sm")}><Grid className="h-3.5 w-3.5 mr-2" /> Project</Button>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg" onClick={() => {
             const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
             navigator.clipboard.writeText(fullZip);
             toast({ title: "Project Bundled", description: "Full project structure copied to clipboard." });
          }}>
            <Download className="h-4 w-4 mr-2" /> Download Project
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-[300px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b border-border/50 h-12">
            {[
              { id: 'ai', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'files', icon: <FolderOpen className="w-3.5 h-3.5" /> },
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
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                      <Github className="w-3 h-3" /> GitHub Clone
                    </label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="https://github.com/user/repo" 
                        className="h-9 bg-muted/10 text-xs" 
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                      />
                      <Button size="sm" className="h-9 px-3" onClick={() => handleGenerate(true)} disabled={isGenerating}>
                        Clone
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Generate Vision</label>
                    <Textarea 
                      placeholder="e.g. Build a Netflix-style UI with multiple screens..." 
                      className="min-h-[120px] text-xs bg-muted/10"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                    <Button className="w-full bg-primary h-11 font-bold" onClick={() => handleGenerate(false)} disabled={isGenerating || (!prompt && !githubUrl)}>
                      {isGenerating ? "FORGING..." : "GENERATE PROJECT"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-border/30">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Native Atoms</label>
                  <div className="grid grid-cols-2 gap-2">
                    {projectAtoms.map(item => (
                      <button 
                        key={item.name} 
                        onClick={() => handleAddAtom(item)}
                        className="flex items-center gap-2 p-2 rounded-lg border border-border/50 bg-muted/5 hover:bg-muted/10 transition-all text-[10px] font-bold uppercase tracking-tight"
                      >
                        <span className="text-primary">{item.icon}</span>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border/30">
                  <div className="bg-black/40 rounded-lg p-3 font-mono text-[9px] text-primary/60 min-h-[120px] space-y-1">
                    {forgeLogs.map((log, i) => <div key={i}>{log}</div>)}
                    {isGenerating && <div className="animate-pulse">_</div>}
                  </div>
                </div>
              </div>
            )}

            {sidebarTab === 'files' && (
              <div className="p-4 space-y-4">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Project Files</label>
                <div className="space-y-1">
                  {files.map(file => (
                    <div 
                      key={file.id}
                      onClick={() => setActiveFileId(file.id)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all border border-transparent",
                        activeFileId === file.id ? "bg-primary/10 border-primary/20 text-primary" : "hover:bg-muted/20"
                      )}
                    >
                      {file.type === 'screen' ? <FileType className="w-3.5 h-3.5 opacity-60" /> : <FileJson className="w-3.5 h-3.5 opacity-60" />}
                      <span className="text-xs font-medium truncate">{file.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </aside>

        {/* Main Viewport Area */}
        <main className="flex-1 bg-[#161418] relative overflow-hidden flex flex-col">
          <div className="h-12 border-b bg-card/50 backdrop-blur-md flex items-center px-4 justify-between shrink-0">
             <div className="flex items-center gap-2">
               {DEVICE_PRESETS.map(device => (
                 <Button 
                    key={device.id} 
                    variant={selectedDeviceId === device.id ? 'secondary' : 'ghost'} 
                    size="sm" 
                    className={cn("h-7 px-2 text-[10px]", selectedDeviceId === device.id && "bg-card text-primary")}
                    onClick={() => setSelectedDeviceId(device.id)}
                 >
                   {device.name}
                 </Button>
               ))}
               <Separator orientation="vertical" className="h-4 mx-2" />
               <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setIsLandscape(!isLandscape)}>
                 <RotateCw className={cn("w-3 h-3 transition-transform", isLandscape && "rotate-90")} />
               </Button>
             </div>
             <div className="text-[10px] font-mono opacity-40">
                {currentDevice.width} x {currentDevice.height}
             </div>
          </div>

          <div className="flex-1 relative overflow-auto p-12 flex justify-center items-start canvas-grid">
            {viewTab === 'design' && (
              <div 
                className="bg-[#121014] shadow-2xl transition-all duration-500 rounded-[40px] border-[12px] border-[#333] relative overflow-hidden"
                style={{ width: currentDevice.width, minHeight: currentDevice.height }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#333] rounded-b-2xl z-50 flex items-center justify-center">
                  <div className="w-12 h-1 bg-white/10 rounded-full" />
                </div>
                <div className="relative w-full h-full p-8 flex flex-col items-center justify-center text-center gap-4">
                  <MonitorSmartphone className="w-12 h-12 opacity-10" />
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-30">
                    {activeFile?.type === 'screen' ? `Visual Preview: ${activeFile.name}` : 'Configuration View'}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 italic">Interactive design canvas rendering active...</p>
                </div>
              </div>
            )}

            {viewTab === 'code' && (
              <div className="w-full max-w-4xl h-full bg-[#121014] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
                <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 justify-between">
                   <div className="flex items-center gap-2">
                     <FileCode className="w-3 h-3 text-primary" />
                     <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{activeFile?.path}</span>
                   </div>
                   <Button variant="ghost" size="sm" className="h-7 text-xs text-primary" onClick={() => {
                      if (activeFile) {
                        navigator.clipboard.writeText(activeFile.content);
                        toast({ title: "Copied", description: "Source code copied." });
                      }
                   }}>Copy</Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                   <pre className="text-xs font-mono text-primary/80 whitespace-pre-wrap leading-relaxed">
                     {activeFile ? activeFile.content : '// Select a file to edit'}
                   </pre>
                </ScrollArea>
              </div>
            )}
            
            {viewTab === 'overview' && (
              <div className="w-full max-w-6xl grid grid-cols-3 gap-8">
                {files.filter(f => f.type === 'screen').map(screen => (
                  <div key={screen.id} className="group relative">
                    <div className="aspect-[9/16] bg-card border border-border/50 rounded-2xl overflow-hidden shadow-lg transition-all group-hover:border-primary/50 flex flex-col">
                       <div className="p-3 border-b border-border/50 flex justify-between items-center">
                         <span className="text-[10px] font-bold uppercase">{screen.name}</span>
                         <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setActiveFileId(screen.id)}>
                            <Eye className="w-3 h-3" />
                         </Button>
                       </div>
                       <div className="flex-1 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity">
                         <Smartphone className="w-12 h-12" />
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar: Properties */}
        <aside className="w-[300px] border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b border-border/50 flex items-center px-4">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Inspector</span>
          </div>
          <div className="p-8 text-center text-[10px] text-muted-foreground opacity-30 flex flex-col items-center gap-4 uppercase font-bold tracking-widest mt-20">
            <Layers className="w-10 h-10" />
            <p>Select an element in the code or preview to edit its properties</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
