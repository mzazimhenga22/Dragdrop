"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Sparkles, FolderOpen, Palette, Image as ImageIcon, Settings, History as HistoryIcon, Command as CommandIcon, Search, LayoutPanelLeft, ListMusic, Layers, Terminal as TerminalIcon, MessageSquare, Box, Undo2, Redo2, Trash2, Copy, Zap, Cloud, Database, Lock } from 'lucide-react';
import { cn, formatCode } from '@/lib/utils';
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
import { projectArchitect } from '@/ai/flows/project-architect';

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [githubUrl, setGithubUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Welcome to Forge Studio Terminal", "Ready..."]);
  const [showTerminal, setShowTerminal] = useState(false);
  
  const [history, setHistory] = useState<VFile[][]>([]);
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>(null);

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
        "@react-navigation/stack": "^7.0.0",
        "lucide-react-native": "*",
        "expo-linear-gradient": "*",
        "expo-blur": "*",
        "expo-av": "*"
      }
    }, null, 2) },
    { id: 'app-json', name: 'app.json', path: 'app.json', type: 'json', content: JSON.stringify({ expo: { name: "New App", slug: "new-app", version: "1.0.0", sdkVersion: "55.0.0" } }, null, 2) },
    { id: 'app-tsx', name: 'App.tsx', path: 'App.tsx', type: 'screen', content: `import React from 'react';\nimport { View, StyleSheet } from 'react-native';\n\nexport default function App() {\n  return (\n    <View style={styles.container}>\n    </View>\n  );\n}\n\nconst styles = StyleSheet.create({\n  container: {\n    flex: 1,\n    backgroundColor: '#000', \n  },\n});` }
  ]);

  const pushToHistory = useCallback((newFiles: VFile[]) => {
    setHistory(prev => {
      const current = prev.slice(0, historyPointer + 1);
      return [...current, newFiles].slice(-20);
    });
    setHistoryPointer(prev => prev + 1);
  }, [historyPointer]);

  const handleUndo = () => {
    if (historyPointer > 0) {
      const prevFiles = history[historyPointer - 1];
      setFiles(prevFiles);
      setHistoryPointer(prev => prev - 1);
      setSelectedAtomId(null);
    }
  };

  const [activeFileId, setActiveFileId] = useState<string | null>('app-tsx');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [theme, setTheme] = useState<ProjectTheme>({
    primary: '#D54AF7',
    secondary: '#5538E0',
    background: '#0a0a0a',
    radius: 12
  });

  useEffect(() => {
    const saved = localStorage.getItem('forge-project');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.projectName) setProjectName(data.projectName);
        if (data.files) { setFiles(data.files); setHistory([data.files]); setHistoryPointer(0); }
        if (data.assets) setAssets(data.assets);
        if (data.theme) setTheme(data.theme);
        if (data.activeFileId) setActiveFileId(data.activeFileId);
        if (data.chatHistory) setChatHistory(data.chatHistory);
      } catch (e) {}
    } else {
      setHistory([files]);
      setHistoryPointer(0);
    }
  }, []);

  useEffect(() => {
    const stateToSave = { projectName, files, assets, theme, activeFileId, prompt, chatHistory };
    localStorage.setItem('forge-project', JSON.stringify(stateToSave));
  }, [projectName, files, assets, theme, activeFileId, prompt, chatHistory]);
  
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [zoom, setZoom] = useState(0.85);
  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [sidebarTab, setSidebarTab] = useState<'forge' | 'chat' | 'files' | 'theme' | 'assets'>('forge');
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  
  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const updatePackageJson = useCallback((newDeps: Record<string, string>) => {
    setFiles(prev => prev.map(f => {
      if (f.path === 'package.json') {
        try {
          const pkg = JSON.parse(f.content);
          return { ...f, content: JSON.stringify({ 
            ...pkg, 
            dependencies: { ...pkg.dependencies, ...newDeps } 
          }, null, 2) };
        } catch (e) { return f; }
      }
      return f;
    }));
  }, []);

  const handleGenerate = async (customPrompt?: string, isClone = false, intent: 'create' | 'refine' = 'create', imageBase64?: string, imagesBase64?: string[]) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() && !githubUrl.trim() && !imageBase64 && !imagesBase64?.length) return;
    
    const newChatHistory = [...chatHistory, { role: 'user' as const, content: activePrompt || "[Media Request]" }];
    setChatHistory(newChatHistory);
    setPrompt('');
    setIsGenerating(true);
    
    addLog(intent === 'create' ? "Forging New Architecture..." : "Linking Logic Patterns...");
    
    try {
      const result = await projectArchitect({ 
        prompt: activePrompt,
        currentFiles: files.map(f => ({ path: f.path, content: f.content })),
        history: newChatHistory.map(m => `${m.role}: ${m.content}`),
        intent,
        imageBase64,
        imagesBase64
      });
      
      let nextFiles: VFile[] = [];
      const formattedIncomingFiles = await Promise.all(result.files.map(async f => ({
        ...f,
        content: f.path.endsWith('.json') ? f.content : await formatCode(f.content)
      })));

      if (intent === 'create' || isClone) {
        nextFiles = formattedIncomingFiles.map(f => ({
          id: Math.random().toString(36).substr(2, 9),
          name: f.path.split('/').pop() || f.path,
          path: f.path,
          content: f.content,
          type: f.path.includes('/screens/') ? 'screen' : 'logic'
        }));
        setFiles(nextFiles);
        const first = nextFiles.find(f => f.type === 'screen') || nextFiles[0];
        if (first) setActiveFileId(first.id);
      } else {
        const merged = [...files];
        formattedIncomingFiles.forEach(f => {
          const idx = merged.findIndex(existing => existing.path === f.path);
          if (idx !== -1) merged[idx] = { ...merged[idx], content: f.content };
          else merged.push({ id: Math.random().toString(36).substr(2, 9), name: f.path.split('/').pop() || f.path, path: f.path, content: f.content, type: 'logic' });
        });
        nextFiles = merged;
        setFiles(nextFiles);
      }

      pushToHistory(nextFiles);
      setProjectName(result.projectName);
      updatePackageJson(result.dependencies);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.explanation }]);
      addLog("Logic Synchronization Complete.");
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const atom = e.dataTransfer.getData('atom');
    const cloudService = e.dataTransfer.getData('cloudService');
    const dataSource = e.dataTransfer.getData('dataSource');
    
    if (!activeFile) return;

    if (dataSource) {
      addLog(`Linking Logic Source: ${dataSource}...`);
      let sourcePrompt = "";
      if (dataSource === 'mock-products') sourcePrompt = `In ${activeFile.path}, implement an e-commerce product catalog logic linking. Create a 'products' state using a mock API fetch, and map it to a professional grid layout with cards.`;
      else if (dataSource === 'chat-messages') sourcePrompt = `In ${activeFile.path}, implement a real-time chat message stream pattern. Link the UI to a messages state and add a scrollable list that auto-scrolls to bottom.`;
      else sourcePrompt = `In ${activeFile.path}, link a live TMDB trending movie data source to the UI. Implement the fetch logic and display results in a horizontal scrolling row.`;
      
      handleGenerate(sourcePrompt, false, 'refine');
      return;
    }

    if (cloudService) {
      addLog(`Connecting ${cloudService} Bridge...`);
      updatePackageJson({ "firebase": "^11.0.0" });
      handleGenerate(`Integrate the ${cloudService} backend service into ${activeFile.path}. Add the necessary imports, configuration bridge, and a sample usage hook (e.g. useAuth or Firestore collection listener).`, false, 'refine');
      return;
    }

    if (atom) {
      addLog(`Synthesizing atom: ${atom}...`);
      handleGenerate(`In the file ${activeFile.path}, please intelligently add a high-fidelity ${atom} component into the layout.`, false, 'refine');
    }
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
          toast({ title: "Project Bundled", description: "All files copied to clipboard." });
        }}
        onBuild={() => setShowTerminal(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b h-12 shrink-0 bg-card">
            {[
              { id: 'forge', icon: <Box className="w-4 h-4" />, label: 'Forge' },
              { id: 'chat', icon: <MessageSquare className="w-4 h-4" />, label: 'Chat' },
              { id: 'files', icon: <FolderOpen className="w-4 h-4" />, label: 'Files' },
              { id: 'theme', icon: <Palette className="w-4 h-4" />, label: 'Theme' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setSidebarTab(tab.id as any)} 
                className={cn(
                  "h-12 w-full flex flex-col items-center justify-center gap-1 transition-all", 
                  sidebarTab === tab.id ? "text-primary border-b-2 border-primary bg-primary/5" : "text-muted-foreground opacity-60 hover:opacity-100"
                )}
              >
                {tab.icon}
                <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden">
            {(sidebarTab === 'forge' || sidebarTab === 'chat') && (
              <SidebarAI 
                activeTab={sidebarTab as 'forge' | 'chat'}
                prompt={prompt} setPrompt={setPrompt}
                githubUrl={githubUrl} setGithubUrl={setGithubUrl}
                isGenerating={isGenerating} 
                onGenerate={handleGenerate}
                logs={forgeLogs}
                chatHistory={chatHistory}
              />
            )}
            {sidebarTab === 'files' && <SidebarFiles files={files} activeFileId={activeFileId} setActiveFileId={setActiveFileId} />}
            {sidebarTab === 'theme' && <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => {}} />}
          </div>
        </aside>

        <main className="flex-1 bg-[#050505] relative overflow-hidden flex flex-col">
          <DeviceControls 
            selectedDeviceId={selectedDeviceId} setSelectedDeviceId={setSelectedDeviceId}
            isLandscape={isLandscape} setIsLandscape={setIsLandscape}
            currentDevice={currentDevice}
            zoom={zoom} setZoom={setZoom}
          />

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {viewTab === 'design' && (
              <CanvasDesign 
                activeFile={activeFile} 
                isGenerating={isGenerating} 
                currentDevice={currentDevice} 
                zoom={zoom} 
                onDrop={handleDrop} 
              />
            )}
            {viewTab === 'code' && (
              <CanvasCode activeFile={activeFile} onChange={(newContent) => {
                if (activeFileId) setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
              }} />
            )}
            {viewTab === 'overview' && (
              <CanvasOverview files={files} setActiveFileId={setActiveFileId} onAddModule={() => setSidebarTab('forge')} />
            )}
          </div>

          {showTerminal && (
            <Terminal logs={terminalLogs} onClose={() => setShowTerminal(false)} onRunCommand={(cmd) => {
              setTerminalLogs(prev => [...prev, `$ ${cmd}`]);
            }} />
          )}
        </main>

        <aside className="w-[280px] border-l bg-card flex flex-col shrink-0">
          <InspectorPanel activeFile={activeFile} theme={theme} onRefine={(instruction) => handleGenerate(instruction, false, 'refine')} />
        </aside>
      </div>
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={() => {}} />
    </div>
  );
}
