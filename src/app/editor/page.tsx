
"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { VFile, DEVICE_PRESETS, ProjectTheme, DataSource, DataBinding } from './types';
import { EditorHeader } from '@/components/editor/header';
import { SidebarAI } from '@/components/editor/sidebar-ai';
import { SidebarFiles } from '@/components/editor/sidebar-files';
import { SidebarTheme } from '@/components/editor/sidebar-theme';
import { SidebarTemplates } from '@/components/editor/sidebar-templates';
import { SidebarSchematic } from '@/components/editor/sidebar-schematic';
import { SidebarIcons } from '@/components/editor/sidebar-icons';
import { DeviceControls } from '@/components/editor/device-controls';
import { CanvasDesign } from '@/components/editor/canvas-design';
import { CanvasCode } from '@/components/editor/canvas-code';
import { CanvasOverview } from '@/components/editor/canvas-overview';
import { CommandPalette } from '@/components/editor/command-palette';
import { InspectorPanel } from '@/components/editor/inspector-panel';
import { Terminal } from '@/components/editor/terminal';
import { StatusBar } from '@/components/editor/status-bar';
import { ActivityBar } from '@/components/editor/activity-bar';
import { SidebarState } from '@/components/editor/sidebar-state';
import { projectArchitect } from '@/ai/flows/project-architect';
import { formatCode } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const ATOM_SNIPPETS: Record<string, string | ((...args: any[]) => string)> = {
  'Header': `<View style={{ height: 60, width: '100%', backgroundColor: 'transparent', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 }}>\n  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>Page Title</Text>\n  <View style={{ flexDirection: 'row', gap: 12 }}>\n    {/* Actions */}\n  </View>\n</View>`,
  'AppBar': `<View style={{ height: 56, width: '100%', backgroundColor: '#D54AF7', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 }}>\n  <TouchableOpacity><Icon name="ArrowLeft" size={24} color="#fff" /></TouchableOpacity>\n  <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold', marginLeft: 16, flex: 1 }}>Title</Text>\n  <TouchableOpacity><Icon name="Search" size={24} color="#fff" /></TouchableOpacity>\n</View>`,
  'Card': `<View style={{ padding: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, margin: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>\n  <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>Card Title</Text>\n  <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>Card content goes here...</Text>\n</View>`,
  'Button': `<TouchableOpacity style={{ backgroundColor: '#D54AF7', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginVertical: 8 }}>\n  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Button</Text>\n</TouchableOpacity>`,
  'IconButton': `<TouchableOpacity style={{ padding: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' }}>\n  <Icon name="Settings" size={20} color="#fff" />\n</TouchableOpacity>`,
  'FAB': `<TouchableOpacity style={{ position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#D54AF7', alignItems: 'center', justifyContent: 'center', shadowColor: '#D54AF7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5, zIndex: 50 }}>\n  <Icon name="Plus" size={24} color="#fff" />\n</TouchableOpacity>`,
  'Text': `<Text style={{ color: '#fff', fontSize: 16, marginVertical: 4 }}>Text Content</Text>`,
  'Image': `<Image source={{ uri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop' }} style={{ width: '100%', height: 200, borderRadius: 12, marginVertical: 8 }} resizeMode="cover" />`,
  'Container': `<View style={{ padding: 16, backgroundColor: 'transparent', borderRadius: 0 }}>\n  {/* Nested Content */}\n</View>`,
  'Row': `<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 8 }}>\n  {/* Horizontal Items */}\n</View>`,
  'Column': `<View style={{ flexDirection: 'column', gap: 12, marginVertical: 8 }}>\n  {/* Vertical Items */}\n</View>`,
  'Stack': `<View style={{ position: 'relative', width: '100%', height: 200, marginVertical: 8, overflow: 'hidden', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)' }}>\n  {/* Absolute Positioned Items */}\n</View>`,
  'ListView': `<ScrollView style={{ flex: 1, width: '100%' }} contentContainerStyle={{ padding: 16, gap: 12 }}>\n  {/* List Items */}\n</ScrollView>`,
  'Spacer': `<View style={{ flex: 1 }} />`,
  'Divider': `<View style={{ height: 1, width: '100%', backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 16 }} />`,
  'TextField': `<TextInput style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginVertical: 8, fontSize: 16 }} placeholder="Enter text..." placeholderTextColor="rgba(255,255,255,0.4)" />`,
  'Switch': `<View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8, paddingVertical: 8 }}><Text style={{ color: '#fff', fontSize: 16 }}>Setting</Text><Switch value={true} trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#D54AF7' }} /></View>`,
  'BottomNavBar': `<View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 80, backgroundColor: '#121212', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingBottom: 20, position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 100 }}>\n  <TouchableOpacity style={{ alignItems: 'center' }}><Icon name="Home" size={24} color="#D54AF7" /><Text style={{ color: '#D54AF7', fontSize: 10, marginTop: 4 }}>Home</Text></TouchableOpacity>\n  <TouchableOpacity style={{ alignItems: 'center' }}><Icon name="Search" size={24} color="rgba(255,255,255,0.5)" /><Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 4 }}>Search</Text></TouchableOpacity>\n  <TouchableOpacity style={{ alignItems: 'center' }}><Icon name="User" size={24} color="rgba(255,255,255,0.5)" /><Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 4 }}>Profile</Text></TouchableOpacity>\n</View>`,
  'Icon': (name: string) => `<Icon name="${name}" size={24} color="#D54AF7" />`,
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
  
  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'api-1', name: 'Netflix Catalog', type: 'api', endpoint: 'https://api.example.com/movies', schema: { title: 'string', rating: 'number', image: 'string' } },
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
import { StyleSheet, Text, View, SafeAreaView } from 'react-native';
import { useTheme } from '@react-navigation/native';

export default function App() {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.content}>
        <Text style={styles.text}>Open up App.tsx to start working on your app!</Text>
      </SafeAreaView>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    color: '#ffffff',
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
    background: '#000000', // Start with black
    radius: 12
  });

  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [activeActivity, setActiveActivity] = useState<'explorer' | 'search' | 'forge' | 'chat' | 'theme' | 'templates' | 'schematic' | 'icons' | 'state'>('explorer');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [isMultiView, setIsMultiView] = useState(false);
  const [zoom, setZoom] = useState(isMobile ? 0.6 : 0.85);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [selectedComponentName, setSelectedComponentName] = useState<string | undefined>(undefined);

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

  // Keyboard Shortcuts for Undo/Redo & Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen(true);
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
    const iconName = e.dataTransfer.getData('iconName');
    if (!atom || (!ATOM_SNIPPETS[atom] && atom !== 'Icon')) return;

    const currentFile = files.find(f => f.id === activeFileId);
    if (!currentFile || (currentFile.type !== 'screen' && currentFile.name !== 'App.tsx')) {
      toast({ variant: 'destructive', title: "Target Error", description: "Select a screen file to drop components." });
      return;
    }

    saveToHistory();
    addLog(`FORGE: Injecting ${atom} locally ${spatialHint || ''}...`);
    
    let snippet = '';
    if (atom === 'Icon' && iconName) {
      snippet = (ATOM_SNIPPETS['Icon'] as any)(iconName);
    } else {
      snippet = ATOM_SNIPPETS[atom] as string;
    }
    
    let content = currentFile.content;
    const isTopElement = atom.toLowerCase().includes('header') || atom.toLowerCase().includes('appbar');
    const isBottomElement = atom.toLowerCase().includes('bottomnavbar') || atom.toLowerCase().includes('fab');
    const dropAtTop = isTopElement || (spatialHint && spatialHint.includes('top'));
    const dropAtBottom = isBottomElement || (spatialHint && spatialHint.includes('bottom'));

    if (dropAtTop) {
      // Find the first opening container tag and insert after it
      const containerOpenTags = [
        /<SafeAreaProvider[^>]*>/,
        /<SafeAreaView[^>]*>/,
        /<ScrollView[^>]*>/,
        /<View[^>]*>/
      ];
      
      let earliestMatch: { index: number, length: number } | null = null;
      
      for (const pattern of containerOpenTags) {
        const match = content.match(pattern);
        if (match && match.index !== undefined) {
          if (earliestMatch === null || match.index < earliestMatch.index) {
            earliestMatch = { index: match.index, length: match[0].length };
          }
        }
      }

      if (earliestMatch) {
        const insertPos = earliestMatch.index + earliestMatch.length;
        const before = content.substring(0, insertPos);
        const after = content.substring(insertPos);
        content = `${before}\n      ${snippet}${after}`;
      } else {
        // Fallback to end if no container found
        content = content.replace(/\);\s*$/, `\n      ${snippet}\n    );`);
      }
    } else if (dropAtBottom) {
      // Insert before the last closing container tag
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
    } else {
      // Standard middle insertion logic - insert before the first closing tag found from the bottom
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
    }

    const formatted = await formatCode(content);
    setFiles(prev => prev.map(f => f.id === currentFile.id ? { ...f, content: formatted } : f));
    toast({ title: "Component Added", description: `Injected high-fidelity ${atom} ${dropAtTop ? 'at the top' : 'at the bottom'} of the screen.` });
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
      />

      <div className="flex flex-1 overflow-hidden relative">
        {!isMobile && (
          <div className="flex border-r shrink-0">
            <ActivityBar active={activeActivity} onSelect={setActiveActivity} />
            <aside className="w-[260px] bg-card/50 flex flex-col overflow-hidden">
              {activeActivity === 'explorer' && <SidebarFiles files={files} activeFileId={activeFileId} setActiveFileId={handleFileSelect} previewFileId={previewFileId} setPreviewFileId={setPreviewFileId} openEditors={openEditors} setOpenEditors={setOpenEditors} />}
              {activeActivity === 'schematic' && (
                <SidebarSchematic 
                  activeFile={activeFile} 
                  onSelectComponent={(name) => setSelectedComponentName(name)} 
                  onDeleteComponent={(name) => handleGenerate(`Remove the component ${name} from the active screen.`, false, 'refine')}
                  onDuplicateComponent={(name) => handleGenerate(`Duplicate the component ${name} in the active screen.`, false, 'refine')}
                  onRenameComponent={(oldName, newName) => handleGenerate(`Rename the component ${oldName} to ${newName} in the active screen.`, false, 'refine')}
                />
              )}
              {activeActivity === 'icons' && <SidebarIcons />}
              {(activeActivity === 'forge' || activeActivity === 'chat') && <SidebarAI activeTab={activeActivity as any} prompt={prompt} setPrompt={setPrompt} isGenerating={isGenerating} onGenerate={handleGenerate} logs={forgeLogs} chatHistory={chatHistory} dataSources={dataSources} onAddDataSource={(ds) => setDataSources(prev => [...prev, ds])} />}
              {activeActivity === 'theme' && <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => handleGenerate(`Apply background color ${theme.background} to the main container style in the active screen.`, false, 'refine')} onQuickForge={(instruction) => handleGenerate(instruction, false, 'refine')} />}
              {activeActivity === 'templates' && <SidebarTemplates onSelectTemplate={(id) => handleGenerate(`Synthesize ${id} template logic.`, false, 'create')} isGenerating={isGenerating} />}
              {activeActivity === 'state' && <SidebarState />}
            </aside>
          </div>
        )}

        <main className="flex-1 bg-[#050505] relative overflow-hidden flex flex-col">
          <DeviceControls 
            selectedDeviceId={selectedDeviceId} setSelectedDeviceId={setSelectedDeviceId}
            isLandscape={isLandscape} setIsLandscape={setIsLandscape}
            isMultiView={isMultiView} setIsMultiView={setIsMultiView}
            currentDevice={currentDevice} zoom={zoom} setZoom={setZoom}
          />

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {viewTab === 'design' && (
              <CanvasDesign 
                files={files}
                activeFile={previewFile} 
                isGenerating={isGenerating} 
                currentDevice={currentDevice} 
                isMultiView={isMultiView}
                zoom={zoom} 
                onDrop={handleDrop}
                onSelectComponent={(name) => {
                  setSelectedComponentName(name);
                }}
                onRefine={(instruction) => handleGenerate(instruction, false, 'refine')}
                onDelete={() => handleGenerate("Remove the selected component and its associated styles from the active screen. Ensure the layout remains valid.", false, 'refine')}
                theme={theme}
                selectedComponentName={selectedComponentName}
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
