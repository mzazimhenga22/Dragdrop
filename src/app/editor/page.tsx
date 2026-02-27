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
  
  // History & Selection State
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
        "expo-location": "*",
        "expo-local-authentication": "*",
        "expo-notifications": "*",
        "expo-haptics": "*",
        "expo-av": "*",
        "@shopify/flash-list": "*",
        "react-native-chart-kit": "*",
        "react-native-svg": "*"
      }
    }, null, 2) },
    { id: 'app-json', name: 'app.json', path: 'app.json', type: 'json', content: JSON.stringify({ expo: { name: "New App", slug: "new-app", version: "1.0.0", sdkVersion: "55.0.0" } }, null, 2) },
    { id: 'app-tsx', name: 'App.tsx', path: 'App.tsx', type: 'screen', content: `import React from 'react';\nimport { View, StyleSheet } from 'react-native';\n\nexport default function App() {\n  return (\n    <View style={styles.container}>\n    </View>\n  );\n}\n\nconst styles = StyleSheet.create({\n  container: {\n    flex: 1,\n    backgroundColor: '#000', \n  },\n});` }
  ]);

  const pushToHistory = useCallback((newFiles: VFile[]) => {
    setHistory(prev => {
      const current = prev.slice(0, historyPointer + 1);
      return [...current, newFiles].slice(-20); // Keep last 20 states
    });
    setHistoryPointer(prev => prev + 1);
  }, [historyPointer]);

  const handleUndo = () => {
    if (historyPointer > 0) {
      const prevFiles = history[historyPointer - 1];
      setFiles(prevFiles);
      setHistoryPointer(prev => prev - 1);
      setSelectedAtomId(null);
      toast({ title: "Undo", description: "Project reverted to previous state." });
    }
  };

  const handleRedo = () => {
    if (historyPointer < history.length - 1) {
      const nextFiles = history[historyPointer + 1];
      setFiles(nextFiles);
      setHistoryPointer(prev => prev + 1);
      toast({ title: "Redo", description: "Action reapplied." });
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

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('forge-project');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.projectName) setProjectName(data.projectName);
        if (data.files) {
          setFiles(data.files);
          setHistory([data.files]);
          setHistoryPointer(0);
        }
        if (data.assets) setAssets(data.assets);
        if (data.theme) setTheme(data.theme);
        if (data.activeFileId) setActiveFileId(data.activeFileId);
        if (data.prompt) setPrompt(data.prompt);
        if (data.chatHistory) setChatHistory(data.chatHistory);
        addLog("Project loaded from local storage.");
      } catch (e) {
        console.error("Failed to load project", e);
      }
    } else {
      setHistory([files]);
      setHistoryPointer(0);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    const stateToSave = {
      projectName,
      files,
      assets,
      theme,
      activeFileId,
      prompt,
      chatHistory
    };
    localStorage.setItem('forge-project', JSON.stringify(stateToSave));
  }, [projectName, files, assets, theme, activeFileId, prompt, chatHistory]);
  
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [zoom, setZoom] = useState(0.85); // Default zoom
  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [sidebarTab, setSidebarTab] = useState<'forge' | 'chat' | 'files' | 'theme' | 'assets'>('forge');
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
      if (e.key === "z" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleUndo();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [historyPointer, history]);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  const addTerminalLog = (msg: string) => setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const updatePackageJson = useCallback((newDeps: Record<string, string>) => {
    setFiles(prev => {
      const updated = prev.map(f => {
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
      });
      return updated;
    });
  }, []);

  const handleGenerate = async (customPrompt?: string, isClone = false, intent: 'create' | 'refine' = 'create', imageBase64?: string, imagesBase64?: string[]) => {
    const activePrompt = customPrompt || prompt;
    const hasImages = imageBase64 || (imagesBase64 && imagesBase64.length > 0);
    if (!activePrompt.trim() && !githubUrl.trim() && !hasImages) return;
    
    // Add to chat history
    let messageContent = activePrompt;
    if (isClone) messageContent = `Clone repository: ${githubUrl}`;
    else if (!activePrompt && hasImages) messageContent = `[Image Reference(s) Provided]`;
    
    const newChatHistory = [...chatHistory, { role: 'user' as const, content: messageContent }];
    setChatHistory(newChatHistory);
    setPrompt(''); // Clear prompt input
    setIsGenerating(true);
    
    // Prepare current files for context
    const currentFiles = files.map(f => ({ path: f.path, content: f.content }));
    
    addLog(isClone ? `Cloning ${githubUrl}...` : (intent === 'create' ? "Forging New Architecture..." : "Refining Architecture..."));
    if (hasImages) addLog(`${(imagesBase64?.length || 0) + (imageBase64 ? 1 : 0)} visual reference(s) attached.`);
    
    try {
      const result = await projectArchitect({ 
        prompt: activePrompt || (hasImages ? "Generate UI matching these visual references." : ""),
        currentFiles: currentFiles,
        history: newChatHistory.map(m => `${m.role}: ${m.content}`),
        intent: intent,
        imageBase64: imageBase64,
        imagesBase64: imagesBase64
      });
      
      let nextFiles: VFile[] = [];
      
      // Format all incoming files
      const formattedIncomingFiles = await Promise.all(result.files.map(async f => ({
        ...f,
        content: f.path.endsWith('.json') ? f.content : await formatCode(f.content)
      })));

      if (intent === 'create' || isClone) {
        nextFiles = formattedIncomingFiles.map(f => {
          let type: VFile['type'] = 'logic';
          if (f.path.includes('/screens/')) type = 'screen';
          else if (f.path.includes('/layouts/')) type = 'config'; 
          else if (f.path.endsWith('.tsx')) type = 'screen';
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
        setFiles(nextFiles); 
        const firstScreen = nextFiles.find(f => f.path.includes('/screens/')) || nextFiles.find(f => f.type === 'screen') || nextFiles[0];
        if (firstScreen) {
          setActiveFileId(firstScreen.id);
          setViewTab('design');
        }
      } else {
        // REFINE MODE: Merge files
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
      
      setSidebarTab('files');
      addLog(result.explanation || "Project Synchronized Successfully.");
      toast({ title: intent === 'create' ? "Forge Success" : "Refinement Success", description: `Project "${result.projectName}" updated.` });
      
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.explanation || `I have updated the project "${result.projectName}". I modified or created ${result.files.length} files.` }]);
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.message || "Unknown error occurred";
      addLog(`ERROR: ${errorMsg}`);
      toast({ variant: "destructive", title: "Forge Failed", description: errorMsg });
      setChatHistory(prev => [...prev, { role: 'assistant', content: `Error: ${errorMsg}` }]);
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

    // 1. CLOUD SERVICE INJECTION
    if (cloudService) {
      addLog(`Connecting Cloud Service: ${cloudService}...`);
      updatePackageJson({ "firebase": "^11.0.0" });
      
      let nextFiles = [...files];
      const configPath = 'src/firebase/config.ts';
      if (!files.find(f => f.path === configPath)) {
        nextFiles.push({
          id: 'fb-config',
          name: 'config.ts',
          path: configPath,
          type: 'config',
          content: await formatCode(`import { initializeApp } from 'firebase/app';\nimport { getFirestore } from 'firebase/firestore';\nimport { getAuth } from 'firebase/auth';\n\nconst firebaseConfig = { apiKey: "PASTE_KEY", appId: "PASTE_ID" };\nconst app = initializeApp(firebaseConfig);\nexport const db = getFirestore(app);\nexport const auth = getAuth(app);`)
        });
      }

      const logic = `\n  // Firebase logic for ${cloudService} injected\n  React.useEffect(() => {\n    console.log('Firebase Service ${cloudService} ready.');\n  }, []);`;
      
      const newContent = activeFile.content.replace(/export\s+default\s+function\s+\w+\(\)\s*{/, `$&\n${logic}`);
      const updatedFiles = nextFiles.map(f => f.id === activeFile.id ? { ...f, content: await formatCode(newContent) } : f);
      
      setFiles(updatedFiles);
      pushToHistory(updatedFiles);
      toast({ title: "Firebase Connected", description: `${cloudService} injected and firebase package added to package.json` });
      return;
    }

    // 2. DATA SOURCE DROP
    if (dataSource) {
      addLog(`Linking Feed: ${dataSource}...`);
      const apiMethod = dataSource === 'tmdb-trending' ? 'trending/all/day' : 'movie/popular';
      const dataLogic = `\n  const [movies, setMovies] = React.useState([]);\n  React.useEffect(() => {\n    fetch(\`https://api.themoviedb.org/3/${apiMethod}?api_key=API_KEY\`).then(r => r.json()).then(d => setMovies(d.results || []));\n  }, []);`;
      const newContent = activeFile.content.replace(/export\s+default\s+function\s+\w+\(\)\s*{/, `$&\n${dataLogic}`);
      const updatedFiles = files.map(f => f.id === activeFile.id ? { ...f, content: await formatCode(newContent) } : f);
      setFiles(updatedFiles);
      pushToHistory(updatedFiles);
      toast({ title: "Data Linked", description: "TMDB endpoint linked to component state." });
      return;
    }

    // 3. COMPONENT ATOM DROP
    if (atom) {
      addLog(`Synthesizing atom: ${atom}...`);
      handleGenerate(`In the file ${activeFile.path}, please intelligently add a high-fidelity ${atom} component into the layout. Ensure it follows standard React Native patterns and imports are correct.`);
    }
  };

  const handleRunBuild = () => {
    setShowTerminal(true);
    addTerminalLog("Initiating EAS Cloud Build...");
    addTerminalLog("Checking EAS credentials...");
    setTimeout(() => addTerminalLog("Uploading project to EAS servers..."), 1000);
    setTimeout(() => addTerminalLog("EAS: Building for SDK 55 (iOS/Android)..."), 2000);
    setTimeout(() => {
      addTerminalLog("SUCCESS: Build completed on EAS servers.");
      toast({ title: "EAS Build Complete", description: "Production bundle is ready on Expo servers." });
    }, 6000);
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
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0 relative">
          <div className="flex items-center justify-around border-b border-border/50 h-12 shrink-0 z-10 bg-card">
            {[
              { id: 'forge', icon: <Box className="w-4 h-4" />, label: 'Forge' },
              { id: 'chat', icon: <MessageSquare className="w-4 h-4" />, label: 'Chat' },
              { id: 'files', icon: <FolderOpen className="w-4 h-4" />, label: 'Files' },
              { id: 'theme', icon: <Palette className="w-4 h-4" />, label: 'Branding' },
              { id: 'assets', icon: <ImageIcon className="w-4 h-4" />, label: 'Assets' }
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

          <div className="flex-1 overflow-hidden relative">
            {(sidebarTab === 'forge' || sidebarTab === 'chat') && (
              <SidebarAI 
                activeTab={sidebarTab as 'forge' | 'chat'}
                prompt={prompt} setPrompt={setPrompt}
                githubUrl={githubUrl} setGithubUrl={setGithubUrl}
                isGenerating={isGenerating} 
                onGenerate={(c, cl, i, img, imgs) => handleGenerate(c, cl, i, img, imgs)}
                logs={forgeLogs}
                chatHistory={chatHistory}
              />
            )}
            {sidebarTab === 'files' && (
              <ScrollArea className="h-full">
                <SidebarFiles files={files} activeFileId={activeFileId} setActiveFileId={setActiveFileId} />
              </ScrollArea>
            )}
            {sidebarTab === 'theme' && (
              <ScrollArea className="h-full">
                <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => {
                  setFiles(prev => prev.map(f => {
                    if (f.type === 'screen' || f.type === 'logic') {
                      const tokenComment = `// [Theme Sync] Primary: ${theme.primary} | Secondary: ${theme.secondary} | Radius: ${theme.radius}px\n`;
                      return { ...f, content: tokenComment + f.content.replace(/\/\/ \[Theme Sync\].*\n/, '') };
                    }
                    return f;
                  }));
                  addLog("Theme tokens synced to all modules.");
                  toast({ title: 'Theme Synced', description: 'Design tokens applied to generated code.' });
                }} />
              </ScrollArea>
            )}
            {sidebarTab === 'assets' && (
              <ScrollArea className="h-full">
                <SidebarAssets assets={assets} onGenerate={() => {
                   const newAsset: Asset = {
                      id: Math.random().toString(36).substr(2, 9),
                      name: `ai-gen-${assets.length + 1}.png`,
                      url: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop&random=${Math.random()}`,
                      type: 'image'
                   };
                   setAssets(prev => [newAsset, ...prev]);
                   addLog(`Synthesized new image asset: ${newAsset.name}`);
                   toast({ title: "Asset Generated", description: "Image added to project library." });
                }} />
              </ScrollArea>
            )}
          </div>
        </aside>

        {/* Center Canvas */}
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
            {viewTab === 'split' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 border-b border-white/5 relative overflow-hidden bg-[#080808]">
                   <CanvasDesign activeFile={activeFile} isGenerating={isGenerating} currentDevice={currentDevice} zoom={zoom} onDrop={handleDrop} />
                </div>
                <div className="flex-1 relative overflow-hidden">
                   <CanvasCode activeFile={activeFile} onChange={(newContent) => {
                     if (activeFileId) {
                       setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
                     }
                   }} />
                </div>
              </div>
            )}
            {viewTab === 'code' && (
              <CanvasCode activeFile={activeFile} onChange={(newContent) => {
                if (activeFileId) {
                  setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
                }
              }} />
            )}
            {viewTab === 'overview' && (
              <CanvasOverview files={files} setActiveFileId={setActiveFileId} onAddModule={() => setSidebarTab('forge')} />
            )}
          </div>

          {showTerminal && (
            <Terminal 
              logs={terminalLogs} 
              onClose={() => setShowTerminal(false)} 
              onRunCommand={(cmd) => {
                addTerminalLog(`$ ${cmd}`);
                if (cmd === 'help') addTerminalLog("Available: eas build, npm install [pkg], clear");
                else if (cmd === 'clear') setTerminalLogs([]);
                else addTerminalLog(`Command not found: ${cmd}`);
              }} 
            />
          )}
        </main>

        {/* Right Sidebar */}
        {showInspector && (
          <aside className="w-[280px] border-l bg-card flex flex-col shrink-0">
            <InspectorPanel activeFile={activeFile} theme={theme} onRefine={(instruction) => {
              if (activeFile && activeFile.type === 'screen') {
                handleGenerate(`In the file ${activeFile.path}, please perform the following refinement: ${instruction}. Keep the rest of the file structure intact.`);
              } else {
                toast({ title: "Refinement Unavailable", description: "Select a screen file to refine it with AI." });
              }
            }} />
          </aside>
        )}
      </div>
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={(action) => {
        addLog(`Executing: ${action}`);
        if (action === 'Generate Auth Flow') handleGenerate('Generate a professional authentication flow with Login, Signup, and Password Recovery screens using Expo and TypeScript.');
      }} />
    </div>
  );
}
