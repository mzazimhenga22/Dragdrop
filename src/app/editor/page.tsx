
"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { VFile, DEVICE_PRESETS, ProjectTheme, DataSource, DataBinding } from './types';
import { EditorHeader } from '@/components/editor/header';
import { SidebarAI } from '@/components/editor/sidebar-ai';
import { SidebarFiles } from '@/components/editor/sidebar-files';
import { SidebarTheme } from '@/components/editor/sidebar-theme';
import { SidebarTemplates } from '@/components/editor/sidebar-templates';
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

const ATOM_SNIPPETS: Record<string, string> = {
  'Header': `<View style={{ height: 80, width: '100%', backgroundColor: '#000', borderBottomWidth: 1, borderBottomColor: '#333', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20 }}>\n  <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold' }}>Header Title</Text>\n  <View style={{ flexDirection: 'row', gap: 16 }}>\n    {/* Header Actions Placeholder */}\n  </View>\n</View>`,
  'Card': `<View style={{ padding: 20, backgroundColor: '#1a1a1a', borderRadius: 16, margin: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 }}>\n  <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>Card Title</Text>\n  <Text style={{ color: '#aaa', fontSize: 14, marginTop: 8 }}>Generic card description content goes here...</Text>\n</View>`,
  'Button': `<TouchableOpacity style={{ backgroundColor: '#D54AF7', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>\n  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Action Button</Text>\n</TouchableOpacity>`,
  'Text': `<Text style={{ color: '#fff', fontSize: 16, lineHeight: 24 }}>New high-fidelity text block...</Text>`,
  'Container': `<View style={{ flex: 1, padding: 20, backgroundColor: 'transparent' }}>\n  {/* Nested Content */}\n</View>`,
  'Row': `<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>\n  {/* Horizontal Items */}\n</View>`,
  'Column': `<View style={{ flexDirection: 'column', gap: 12 }}>\n  {/* Vertical Items */}\n</View>`,
};

export default function EditorPage() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Welcome to Forge Studio Terminal", "READY: Metro Bundler listening on port 8081", "SYNC: Project scaffold initialized."]);
  const [showTerminal, setShowTerminal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'api-1', name: 'Product Catalog', type: 'api', endpoint: 'https://api.example.com/products', schema: { name: 'string', price: 'number', image: 'string' } },
  ]);

  const BLANK_EXPO_FILES: VFile[] = [
    { 
      id: 'pkg', 
      name: 'package.json', 
      path: 'package.json', 
      type: 'json', 
      content: JSON.stringify({
        name: "my-new-app",
        version: "1.0.0",
        main: "node_modules/expo/AppEntry.js",
        dependencies: {
          "expo": "~55.0.0",
          "react": "19.0.0",
          "react-native": "0.76.1",
          "react-native-safe-area-context": "4.12.0",
          "expo-status-bar": "~2.0.0",
          "lucide-react-native": "*",
          "@react-navigation/native": "*",
          "@react-navigation/stack": "*",
          "@react-navigation/bottom-tabs": "*",
          "zod": "^3.22.0"
        }
      }, null, 2) 
    },
    { 
      id: 'app-tsx', 
      name: 'App.tsx', 
      path: 'App.tsx', 
      type: 'screen', 
      content: `import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Open up App.tsx to start working on your app!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 20,
  }
});` 
    }
  ];

  const [files, setFiles] = useState<VFile[]>(BLANK_EXPO_FILES);
  const [history, setHistory] = useState<VFile[][]>([]);
  const [redoStack, setRedoStack] = useState<VFile[][]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>('app-tsx');
  const [previewFileId, setPreviewFileId] = useState<string | null>('app-tsx');
  const [openEditors, setOpenEditors] = useState<string[]>(['app-tsx']);
  
  const [theme, setTheme] = useState<ProjectTheme>({
    primary: '#D54AF7',
    secondary: '#5538E0',
    background: '#000000',
    radius: 12
  });

  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [activeActivity, setActiveActivity] = useState<'explorer' | 'search' | 'forge' | 'chat' | 'theme' | 'templates'>('explorer');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [zoom, setZoom] = useState(isMobile ? 0.6 : 0.85);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const saveToHistory = useCallback(() => {
    setHistory(prev => [...prev.slice(-19), files]);
    setRedoStack([]);
  }, [files]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prevState = history[history.length - 1];
    setRedoStack(prev => [...prev, files]);
    setHistory(prev => prev.slice(0, -1));
    setFiles(prevState);
    toast({ title: "Undo", description: "Reverted to previous state." });
  }, [history, files, toast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextState = redoStack[redoStack.length - 1];
    setHistory(prev => [...prev, files]);
    setRedoStack(prev => prev.slice(0, -1));
    setFiles(nextState);
    toast({ title: "Redo", description: "Restored future state." });
  }, [redoStack, files, toast]);

  // Keyboard Shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleFileSelect = (id: string) => {
    setActiveFileId(id);
    if (!openEditors.includes(id)) {
      setOpenEditors(prev => [...prev, id]);
    }
  };

  const handleDrop = async (e: React.DragEvent, spatialHint?: string) => {
    const atom = e.dataTransfer.getData('atom');
    if (!atom || !ATOM_SNIPPETS[atom]) return;

    const currentFile = files.find(f => f.id === activeFileId);
    if (!currentFile || currentFile.type !== 'screen') {
      toast({ variant: 'destructive', title: "Target Error", description: "Select a screen file to drop components." });
      return;
    }

    saveToHistory();
    addLog(`FORGE: Injecting ${atom} locally...`);
    const snippet = ATOM_SNIPPETS[atom];
    
    let content = currentFile.content;
    const containers = ['</View>', '</ScrollView>', '</SafeAreaView>', '</SafeAreaProvider>'];
    let lastIndex = -1;

    for (const tag of containers) {
      const idx = content.lastIndexOf(tag);
      if (idx > lastIndex) lastIndex = idx;
    }

    if (lastIndex !== -1) {
      const before = content.substring(0, lastIndex);
      const after = content.substring(lastIndex);
      content = `${before}\n      ${snippet}\n    ${after}`;
    } else {
      content = content.replace(/\);\s*$/, `\n      ${snippet}\n    );`);
    }

    const formatted = await formatCode(content);
    setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, content: formatted } : f));
    toast({ title: "Component Added", description: `Injected high-fidelity ${atom} into current screen.` });
  };

  const handleGenerate = async (customPrompt?: string, isClone = false, intent: 'create' | 'refine' = 'create', imageBase64?: string, imagesBase64?: string[]) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() && !imageBase64 && !imagesBase64?.length) return;
    
    saveToHistory();
    setChatHistory(prev => [...prev, { role: 'user', content: activePrompt || "[Media Input]" }]);
    setPrompt('');
    setIsGenerating(true);
    addLog(intent === 'create' ? "FORGE: Scaffolding SDK 55 Project..." : "FORGE: Refining Modules...");
    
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
        content: (f.path.endsWith('.json') || f.path.endsWith('.js')) ? f.content : await formatCode(f.content)
      })));

      if (intent === 'create') {
        nextFiles = formattedIncoming.map(f => ({
          id: Math.random().toString(36).substr(2, 9),
          name: f.path.split('/').pop() || f.path,
          path: f.path,
          content: f.content,
          type: f.path.includes('/screens/') ? 'screen' : (f.path.endsWith('.json') ? 'json' : (f.path.endsWith('.js') ? 'config' : 'logic'))
        }));
        const root = nextFiles.find(f => f.path === 'App.tsx');
        if (root) {
          setPreviewFileId(root.id);
          setActiveFileId(root.id);
        }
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
      addLog("FORGE: Project Synced.");
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
      toast({ variant: 'destructive', title: "Forge Error", description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLoadTemplate = async (templateId: string) => {
    saveToHistory();
    setIsGenerating(true);
    addLog(`FORGE: Architecting ${templateId} template...`);
    
    let templatePrompt = "";
    if (templateId === 'auth') {
      templatePrompt = "Create a high-fidelity Auth Flow template with a Login screen, a Signup screen (Google/FB/Github options), and a modern Home dashboard navigation. Use Expo SDK 55 standards.";
    } else if (templateId === 'social') {
      templatePrompt = "Create a modern Social Feed template with an Activity feed, rich Post cards, a Profile screen, and bottom tab navigation.";
    } else if (templateId === 'hr') {
      templatePrompt = `Create a high-fidelity Internal Employee Portal (HR) with EXACTLY the following visual architecture:
1. Hero Section: Uses a professional desk/office background image (https://picsum.photos/seed/hr/800/600). Overlaid is a white card with a cloud-plus icon, company name "Company Name" in bold blue, and subtitle "Internal Employee Portal".
2. Content: A section titled "HR & Recruitment" in bold dark blue.
3. Action Cards: Two large, high-fidelity white cards with shadows. One for 'Employee Referral' with a user-plus icon, and one for 'Leave Request' with a plane/travel icon. 
4. Navigation: A professional bottom tab bar with "HR & Recruitment" and "Employee Rotation" icons.
5. Header: A clean top bar with a menu icon on the left and a "Login" action on the right. 
Use a clean, professional aesthetic with deep blue accents and plenty of whitespace. Ensure App.tsx handles the navigation shell.`;
    } else if (templateId === 'store') {
      templatePrompt = "Create a premium E-commerce Storefront template with a product grid, search, filters, a product details screen, and a shopping cart logic.";
    } else if (templateId === 'admin') {
      templatePrompt = "Create a professional Admin Dashboard with sales analytics charts, order tables, and user management screens.";
    } else if (templateId === 'onboarding') {
      templatePrompt = "Create a cinematic Onboarding experience with step-by-step walkthrough screens and high-fidelity mock data.";
    } else {
      setFiles(BLANK_EXPO_FILES);
      setProjectName("New Mobile Project");
      setActiveFileId('app-tsx');
      setPreviewFileId('app-tsx');
      setOpenEditors(['app-tsx']);
      setIsGenerating(false);
      return;
    }

    try {
      const result = await projectArchitect({ 
        prompt: templatePrompt,
        currentFiles: [], 
        intent: 'create'
      });
      
      const formattedFiles = await Promise.all(result.files.map(async f => ({
        id: Math.random().toString(36).substr(2, 9),
        name: f.path.split('/').pop() || f.path,
        path: f.path,
        content: (f.path.endsWith('.json') || f.path.endsWith('.js')) ? f.content : await formatCode(f.content),
        type: f.path.includes('/screens/') ? 'screen' : (f.path.endsWith('.json') ? 'json' : (f.path.endsWith('.js') ? 'config' : 'logic'))
      } as VFile)));

      setFiles(formattedFiles);
      setProjectName(result.projectName);
      const rootId = formattedFiles.find(f => f.path === 'App.tsx')?.id || formattedFiles[0].id;
      setPreviewFileId(rootId);
      setActiveFileId(rootId);
      setOpenEditors([rootId]);
      addLog("FORGE: Template Synthesized.");
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
      toast({ variant: 'destructive', title: "Template Error", description: err.message });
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
            onDeleteFile={(id) => {
              saveToHistory();
              setFiles(prev => prev.filter(f => f.id !== id));
            }}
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
            onAddDataSource={(ds) => {
              saveToHistory();
              setDataSources(prev => [...prev, ds]);
            }}
          />
        );
      case 'theme':
        return (
          <SidebarTheme 
            theme={theme} 
            setTheme={setTheme} 
            onApply={() => handleGenerate(`Apply updated theme styles across all components. Specifically ensure the global background color is synced to ${theme.background} in the main container styles.`, false, 'refine')}
            onQuickForge={(instruction) => handleGenerate(instruction, false, 'refine')}
          />
        );
      case 'templates':
        return (
          <SidebarTemplates 
            onSelectTemplate={handleLoadTemplate}
            isGenerating={isGenerating}
          />
        );
      default:
        return null;
    }
  };

  const handleEmulatorError = useCallback((err: string) => {
    setTerminalLogs(prev => {
      if (prev[prev.length - 1] === `METRO ERROR: ${err}`) return prev;
      return [...prev, `METRO ERROR: ${err}`];
    });
  }, []);

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden font-body selection:bg-primary/30">
      <EditorHeader 
        projectName={projectName} 
        viewTab={viewTab} 
        setViewTab={setViewTab} 
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={history.length > 0}
        canRedo={redoStack.length > 0}
        onBundle={() => {
          const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
          navigator.clipboard.writeText(fullZip);
          toast({ title: "Bundled", description: "Project copied to clipboard." });
        }}
        onBuild={() => {
          setShowTerminal(true);
          setTerminalLogs(prev => [...prev, "Checking Expo SDK 55 dependencies...", "Bundling Metro Javascript...", "READY: Build complete."]);
        }}
        onNewProject={() => {
          if (confirm("Reset current project? This will wipe your virtual file system.")) {
            saveToHistory();
            setFiles(BLANK_EXPO_FILES);
            setProjectName("New Mobile Project");
            setActiveFileId('app-tsx');
            setPreviewFileId('app-tsx');
            setOpenEditors(['app-tsx']);
          }
        }}
        onSelectTemplate={() => setActiveActivity('templates')}
      />

      <div className="flex flex-1 overflow-hidden relative">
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
                onDrop={handleDrop}
                onError={handleEmulatorError}
              />
            )}
            {viewTab === 'code' && (
              <CanvasCode 
                activeFile={activeFile} 
                onChange={(newContent) => {
                  if (activeFileId) {
                    saveToHistory();
                    setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
                  }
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
            <InspectorPanel 
              activeFile={activeFile} 
              theme={theme} 
              onRefine={(instruction) => handleGenerate(instruction, false, 'refine')} 
              onDelete={() => handleGenerate("Remove the selected component and its associated styles from the active screen. Ensure the layout remains valid.", false, 'refine')}
              dataSources={dataSources} 
            />
          </aside>
        )}
      </div>
      
      <StatusBar 
        projectName={projectName} 
        lineCount={activeFile?.content.split('\n').length || 0}
        activeFile={activeFile}
        problemsCount={terminalLogs.filter(log => log.includes('METRO ERROR')).length}
        onToggleTerminal={() => setShowTerminal(prev => !prev)}
      />
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={(action) => handleGenerate(action, false, 'refine')} />
    </div>
  );
}
