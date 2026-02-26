
"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { generateProjectFromPrompt } from '@/ai/flows/generate-ui-layout-from-prompt';
import { refineUILayout } from '@/ai/flows/refine-ui-layout';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Sparkles, FolderOpen, Palette, Image as ImageIcon, Settings, History, Command as CommandIcon, Search, LayoutPanelLeft, ListMusic, Layers, Terminal as TerminalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { VFile, DEVICE_PRESETS, Asset, ProjectTheme } from './types';
import { EditorHeader } from '@/components/editor/header';
import { SidebarAI } from '@/components/editor/sidebar-ai';
import { SidebarFiles } from '@/components/editor/sidebar-files';
import { SidebarTheme } from '@/components/editor/sidebar-theme';
import { SidebarAssets } from '@/components/editor/sidebar-assets';
import { DeviceControls } from '@/components/editor/device-controls';
import { CanvasDesign } from '@/components/editor/canvas-design';
import { CanvasCode } from '@/components/editor/canvas-code';
import { CanvasOverview } from '@/components/editor/canvas-overview';
import { CommandPalette } from '@/components/editor/command-palette';
import { InspectorPanel } from '@/components/editor/inspector-panel';
import { Terminal } from '@/components/editor/terminal';

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Welcome to Forge Studio Terminal", "Ready..."]);
  const [showTerminal, setShowTerminal] = useState(false);
  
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
        "react-native-safe-area-context": "4.12.0",
        "@react-navigation/native": "^7.0.0",
        "@react-navigation/stack": "^7.0.0"
      }
    }, null, 2) },
    { id: 'app-json', name: 'app.json', path: 'app.json', type: 'json', content: JSON.stringify({ expo: { name: "New App", slug: "new-app", version: "1.0.0", sdkVersion: "55.0.0" } }, null, 2) }
  ]);
  const [activeFileId, setActiveFileId] = useState<string | null>('pkg');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [theme, setTheme] = useState<ProjectTheme>({
    primary: '#D54AF7',
    secondary: '#5538E0',
    background: '#0a0a0a',
    radius: 12
  });
  
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview'>('design');
  const [sidebarTab, setSidebarTab] = useState<'ai' | 'files' | 'theme' | 'assets'>('ai');
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [showInspector, setShowInspector] = useState(true);

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  
  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandOpen((open) => !open);
      }
      if (e.key === "`" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setShowTerminal(prev => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  const addTerminalLog = (msg: string) => setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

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

  const handleGenerate = async (customPrompt?: string, isClone = false) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() && !githubUrl.trim()) return;
    setIsGenerating(true);
    setForgeLogs([]);
    addLog(isClone ? `Cloning ${githubUrl}...` : "Contacting Gemini Forge...");
    
    try {
      const result = await generateProjectFromPrompt({ 
        prompt: activePrompt || (isClone ? `Analyze and extend repo: ${githubUrl}` : ''),
        cloneContext: isClone ? githubUrl : undefined
      });
      
      const newFiles: VFile[] = result.files.map(f => {
        let type: VFile['type'] = 'logic';
        if (f.path.endsWith('.tsx')) type = 'screen';
        else if (f.path.endsWith('.json')) type = 'json';
        else if (f.path.endsWith('.kt') || f.path.endsWith('.swift')) type = 'native';

        return {
          id: Math.random().toString(36).substr(2, 9),
          name: f.path.split('/').pop() || f.path,
          path: f.path,
          content: f.content,
          type
        };
      });

      setFiles(prev => [...prev.filter(f => ['package.json', 'app.json', 'tsconfig.json'].includes(f.path)), ...newFiles]);
      setProjectName(result.projectName);
      updatePackageJson(result.dependencies);
      
      const firstScreen = newFiles.find(f => f.type === 'screen') || newFiles[0];
      if (firstScreen) {
        setActiveFileId(firstScreen.id);
        setViewTab('design');
      }
      
      setSidebarTab('files');
      addLog("Project Architected Successfully.");
      toast({ title: "Forge Success", description: `Project "${result.projectName}" generated.` });
    } catch (err) {
      addLog("ERROR: Project generation failed.");
      toast({ variant: "destructive", title: "Forge Failed", description: "Generation timed out or rejected." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRunBuild = () => {
    setShowTerminal(true);
    addTerminalLog("Running npx expo run:build...");
    addTerminalLog("Bundling JavaScript assets...");
    setTimeout(() => addTerminalLog("Compiling Native Modules..."), 1000);
    setTimeout(() => addTerminalLog("Linking binary resources..."), 2000);
    setTimeout(() => {
      addTerminalLog("BUILD SUCCESSFUL");
      toast({ title: "Build Complete", description: "Native bundle generated successfully." });
    }, 4000);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden font-body">
      <EditorHeader 
        projectName={projectName} 
        viewTab={viewTab} 
        setViewTab={setViewTab} 
        onBundle={() => {
          const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
          navigator.clipboard.writeText(fullZip);
          toast({ title: "Project Bundled", description: "Files copied to clipboard." });
        }}
        onBuild={handleRunBuild}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b border-border/50 h-12">
            {[
              { id: 'ai', icon: <Sparkles className="w-4 h-4" />, label: 'Forge' },
              { id: 'files', icon: <FolderOpen className="w-4 h-4" />, label: 'Files' },
              { id: 'theme', icon: <Palette className="w-4 h-4" />, label: 'Branding' },
              { id: 'assets', icon: <ImageIcon className="w-4 h-4" />, label: 'Assets' }
            ].map(tab => (
              <Button 
                key={tab.id}
                variant="ghost" 
                size="sm" 
                onClick={() => setSidebarTab(tab.id as any)} 
                className={cn(
                  "h-12 w-full rounded-none flex flex-col gap-1 transition-all", 
                  sidebarTab === tab.id ? "text-primary border-b-2 border-primary bg-primary/5" : "text-muted-foreground opacity-60 hover:opacity-100"
                )}
              >
                {tab.icon}
                <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
              </Button>
            ))}
          </div>

          <ScrollArea className="flex-1">
            {sidebarTab === 'ai' && (
              <SidebarAI 
                prompt={prompt} setPrompt={setPrompt}
                githubUrl={githubUrl} setGithubUrl={setGithubUrl}
                isGenerating={isGenerating} onGenerate={(c, cl) => handleGenerate(c, cl)}
                logs={forgeLogs}
              />
            )}
            {sidebarTab === 'files' && (
              <SidebarFiles files={files} activeFileId={activeFileId} setActiveFileId={setActiveFileId} />
            )}
            {sidebarTab === 'theme' && (
              <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => {}} />
            )}
            {sidebarTab === 'assets' && (
              <SidebarAssets assets={assets} onGenerate={() => {}} />
            )}
          </ScrollArea>
        </aside>

        {/* Center Canvas */}
        <main className="flex-1 bg-[#050505] relative overflow-hidden flex flex-col">
          <DeviceControls 
            selectedDeviceId={selectedDeviceId} setSelectedDeviceId={setSelectedDeviceId}
            isLandscape={isLandscape} setIsLandscape={setIsLandscape}
            currentDevice={currentDevice}
          />

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {viewTab === 'design' && (
              <CanvasDesign activeFile={activeFile} isGenerating={isGenerating} currentDevice={currentDevice} onDrop={() => {}} />
            )}
            {viewTab === 'code' && (
              <CanvasCode activeFile={activeFile} />
            )}
            {viewTab === 'overview' && (
              <CanvasOverview files={files} setActiveFileId={setActiveFileId} onAddModule={() => setSidebarTab('ai')} />
            )}
          </div>

          {showTerminal && (
            <Terminal 
              logs={terminalLogs} 
              onClose={() => setShowTerminal(false)} 
              onRunCommand={(cmd) => addTerminalLog(`Running: ${cmd}...`)}
            />
          )}
        </main>

        {/* Right Sidebar */}
        {showInspector && (
          <aside className="w-[280px] border-l bg-card flex flex-col shrink-0">
            <InspectorPanel activeFile={activeFile} theme={theme} onRefine={() => {}} />
          </aside>
        )}
      </div>
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={(a) => addLog(`Running command: ${a}`)} />
    </div>
  );
}
