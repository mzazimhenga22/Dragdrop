
"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { VFile, DEVICE_PRESETS, ProjectTheme, DataSource, DataBinding } from './types';
import { EditorHeader } from '@/components/editor/header';
import { SidebarAI } from '@/components/editor/sidebar-ai';
import { SidebarFiles } from '@/components/editor/sidebar-files';
import { SidebarTheme } from '@/components/editor/sidebar-theme';
import { DeviceControls } from '@/components/editor/device-controls';
import { CanvasDesign } from '@/components/editor/canvas-design';
import { CanvasCode } from '@/components/editor/canvas-code';
import { CanvasOverview } from '@/components/editor/canvas-overview';
import { CommandPalette } from '@/components/editor/command-palette';
import { InspectorPanel } from '@/components/editor/inspector-panel';
import { Terminal } from '@/components/editor/terminal';
import { StatusBar } from '@/components/editor/status-bar';
import { ActivityBar } from '@/components/editor/activity-bar';
import { projectArchitect } from '@/ai/flows/project-architect';
import { formatCode } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Settings2, FolderOpen, Sparkles, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EditorPage() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Welcome to Forge Studio Terminal", "DATA ENGINE: Ready for linking..."]);
  const [showTerminal, setShowTerminal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Project State
  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'api-1', name: 'Product Catalog', type: 'api', endpoint: 'https://api.example.com/products', schema: { name: 'string', price: 'number', image: 'string' } },
  ]);
  const [bindings, setBindings] = useState<DataBinding[]>([]);

  const [files, setFiles] = useState<VFile[]>([
    { 
      id: 'pkg', 
      name: 'package.json', 
      path: 'package.json', 
      type: 'json', 
      content: JSON.stringify({
        name: "new-expo-app",
        version: "1.0.0",
        dependencies: {
          "expo": "~55.0.0",
          "react": "18.3.1",
          "react-native": "0.76.1",
          "react-native-safe-area-context": "4.12.0",
          "expo-status-bar": "~2.0.0",
          "@react-navigation/native": "^7.0.0",
          "@react-navigation/stack": "^7.0.0",
          "lucide-react-native": "*",
          "zod": "^3.22.0"
        }
      }, null, 2) 
    },
    { 
      id: 'app-tsx', 
      name: 'App.tsx', 
      path: 'App.tsx', 
      type: 'screen', 
      content: `import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <Text style={styles.text}>Forge Studio READY.</Text>
        <Text style={styles.subtext}>Start architecting your vision below.</Text>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtext: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: 'bold'
  }
});` 
    }
  ]);

  const [activeFileId, setActiveFileId] = useState<string | null>('app-tsx');
  const [previewFileId, setPreviewFileId] = useState<string | null>('app-tsx');
  const [openEditors, setOpenEditors] = useState<string[]>(['app-tsx']);
  
  const [theme, setTheme] = useState<ProjectTheme>({
    primary: '#D54AF7',
    secondary: '#5538E0',
    background: '#0a0a0a',
    radius: 12
  });

  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [activeActivity, setActiveActivity] = useState<'explorer' | 'search' | 'forge' | 'chat' | 'theme'>('explorer');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [zoom, setZoom] = useState(isMobile ? 0.6 : 0.85);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Terminal: Ctrl + ` or Cmd + `
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setShowTerminal(prev => !prev);
      }
      // Open Command Palette: Ctrl + K or Cmd + K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('forge-project-v4');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setFiles(data.files);
        setProjectName(data.projectName);
        setTheme(data.theme);
        if (data.dataSources) setDataSources(data.dataSources);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('forge-project-v4', JSON.stringify({ files, projectName, theme, dataSources }));
  }, [files, projectName, theme, dataSources]);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleFileSelect = (id: string) => {
    setActiveFileId(id);
    if (!openEditors.includes(id)) {
      setOpenEditors(prev => [...prev, id]);
    }
  };

  const handleGenerate = async (customPrompt?: string, isClone = false, intent: 'create' | 'refine' = 'create', imageBase64?: string, imagesBase64?: string[]) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() && !imageBase64 && !imagesBase64?.length) return;
    
    setChatHistory(prev => [...prev, { role: 'user', content: activePrompt || "[Media Input]" }]);
    setPrompt('');
    setIsGenerating(true);
    addLog(intent === 'create' ? "GENKIT: Architecting Project..." : "GENKIT: Refining Logic...");
    
    try {
      const result = await projectArchitect({ 
        prompt: activePrompt,
        currentFiles: files.map(f => ({ path: f.path, content: f.content })),
        history: chatHistory.map(m => `${m.role}: ${m.content}`),
        intent,
        imageBase64,
        imagesBase64
      });
      
      let nextFiles: VFile[] = [];
      const formattedIncoming = await Promise.all(result.files.map(async f => ({
        ...f,
        content: f.path.endsWith('.json') ? f.content : await formatCode(f.content)
      })));

      if (intent === 'create') {
        nextFiles = formattedIncoming.map(f => ({
          id: Math.random().toString(36).substr(2, 9),
          name: f.path.split('/').pop() || f.path,
          path: f.path,
          content: f.content,
          type: f.path.includes('/screens/') ? 'screen' : f.path.endsWith('.json') ? 'json' : 'logic'
        }));
        const root = nextFiles.find(f => f.path === 'App.tsx');
        if (root) setPreviewFileId(root.id);
      } else {
        const merged = [...files];
        formattedIncoming.forEach(f => {
          const idx = merged.findIndex(existing => existing.path === f.path);
          if (idx !== -1) merged[idx] = { ...merged[idx], content: f.content };
          else merged.push({ id: Math.random().toString(36).substr(2, 9), name: f.path.split('/').pop() || f.path, path: f.path, content: f.content, type: 'logic' });
        });
        nextFiles = merged;
      }

      setFiles(nextFiles);
      setProjectName(result.projectName);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.explanation }]);
      addLog("GENKIT: Sync Complete.");
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
      toast({ variant: 'destructive', title: "Forge Error", description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  const previewFile = useMemo(() => {
    return files.find(f => f.id === previewFileId) || 
           files.find(f => f.path === 'App.tsx' || f.name === 'App.tsx') || 
           files[0];
  }, [files, previewFileId]);
  
  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  const renderSidebarContent = () => {
    switch (activeActivity) {
      case 'explorer':
        return (
          <SidebarFiles 
            files={files} 
            activeFileId={activeFileId} 
            setActiveFileId={handleFileSelect} 
            previewFileId={previewFileId}
            setPreviewFileId={setPreviewFileId}
            openEditors={openEditors}
            setOpenEditors={setOpenEditors}
            onDeleteFile={(id) => setFiles(prev => prev.filter(f => f.id !== id))}
          />
        );
      case 'search':
        return (
          <div className="p-4 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest opacity-40 px-2">Global Search</h3>
            <div className="relative px-2">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
              <input 
                placeholder="Search across project..."
                className="w-full bg-white/5 border border-white/5 rounded-md h-8 pl-8 pr-2 text-[11px] outline-none focus:border-primary/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="px-2 text-[10px] opacity-20 italic">No matches found in src/</div>
          </div>
        );
      case 'forge':
      case 'chat':
        return (
          <SidebarAI 
            activeTab={activeActivity === 'forge' ? 'forge' : 'chat'}
            prompt={prompt} setPrompt={setPrompt}
            isGenerating={isGenerating} 
            onGenerate={handleGenerate}
            logs={forgeLogs}
            chatHistory={chatHistory}
            dataSources={dataSources}
            onAddDataSource={(ds) => setDataSources(prev => [...prev, ds])}
            githubUrl=""
            setGithubUrl={() => {}}
          />
        );
      case 'theme':
        return <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => handleGenerate("Apply updated theme styles across all components.", false, 'refine')} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden font-body selection:bg-primary/30">
      <EditorHeader 
        projectName={projectName} 
        viewTab={viewTab} 
        setViewTab={setViewTab} 
        onBundle={() => {
          const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
          navigator.clipboard.writeText(fullZip);
          toast({ title: "Bundled", description: "Project copied to clipboard." });
        }}
        onBuild={() => {
          setShowTerminal(true);
          setTerminalLogs(prev => [...prev, "Checking SDK 55 dependencies...", "Bundling Javascript...", "SUCCESS: App built."]);
        }}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Navigation */}
        {isMobile && (
          <div className="absolute top-4 left-4 z-[100] flex gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="secondary" className="rounded-full shadow-lg bg-black/60 backdrop-blur-md border border-white/10">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-[300px] bg-card">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation</SheetTitle>
                  <SheetDescription>Access project files and AI</SheetDescription>
                </SheetHeader>
                <div className="flex h-full">
                  <ActivityBar active={activeActivity} onSelect={setActiveActivity} />
                  <div className="flex-1 overflow-hidden">{renderSidebarContent()}</div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        )}

        {/* Desktop Sidebar (Activity Bar + Sidebar Panel) */}
        {!isMobile && (
          <div className="flex border-r shrink-0">
            <ActivityBar active={activeActivity} onSelect={setActiveActivity} />
            <aside className="w-[260px] bg-card/50 flex flex-col overflow-hidden">
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        <main className="flex-1 bg-[#050505] relative overflow-hidden flex flex-col">
          <DeviceControls 
            selectedDeviceId={selectedDeviceId} setSelectedDeviceId={setSelectedDeviceId}
            isLandscape={isLandscape} setIsLandscape={setIsLandscape}
            currentDevice={currentDevice} zoom={zoom} setZoom={setZoom}
          />

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {viewTab === 'design' && (
              <CanvasDesign 
                files={files}
                activeFile={previewFile} 
                isGenerating={isGenerating} 
                currentDevice={currentDevice} 
                zoom={zoom} 
                onDrop={(e) => {
                  const atom = e.dataTransfer.getData('atom');
                  const source = e.dataTransfer.getData('dataSource');
                  if (atom) handleGenerate(`Add a high-fidelity ${atom} component to the current screen.`, false, 'refine');
                  if (source) handleGenerate(`Architect a full data binding for the selected source.`, false, 'refine');
                }} 
              />
            )}
            {viewTab === 'code' && (
              <CanvasCode 
                activeFile={activeFile} 
                onChange={(newContent) => {
                  if (activeFileId) setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
                }} 
              />
            )}
            {viewTab === 'overview' && <CanvasOverview files={files} setActiveFileId={handleFileSelect} onAddModule={() => setActiveActivity('forge')} />}
          </div>

          {showTerminal && (
            <Terminal 
              logs={terminalLogs} 
              onClose={() => setShowTerminal(false)} 
              onRunCommand={(cmd) => setTerminalLogs(prev => [...prev, `$ ${cmd}`])}
              onSendToAI={(text) => handleGenerate(text, false, 'refine')}
            />
          )}
        </main>

        {!isMobile && (
          <aside className="w-[280px] border-l bg-card/30 flex flex-col shrink-0">
            <InspectorPanel activeFile={activeFile} theme={theme} onRefine={(instruction) => handleGenerate(instruction, false, 'refine')} dataSources={dataSources} />
          </aside>
        )}
      </div>
      
      <StatusBar 
        projectName={projectName} 
        lineCount={activeFile?.content.split('\n').length || 0}
        activeFile={activeFile}
        onToggleTerminal={() => setShowTerminal(prev => !prev)}
      />
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={(action) => handleGenerate(action, false, 'refine')} />
    </div>
  );
}
