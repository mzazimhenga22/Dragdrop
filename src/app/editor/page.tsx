
"use client";

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { VFile, DEVICE_PRESETS, Asset, ProjectTheme } from './types';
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
import { projectArchitect } from '@/ai/flows/project-architect';
import { formatCode } from '@/lib/utils';

export default function EditorPage() {
  const { toast } = useToast();
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Welcome to Forge Studio Terminal", "Ready..."]);
  const [showTerminal, setShowTerminal] = useState(false);
  
  // Project State & History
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
          "expo-status-bar": "~2.0.0",
          "react-native-safe-area-context": "4.12.0",
          "lucide-react-native": "*"
        }
      }, null, 2) 
    },
    { 
      id: 'app-tsx', 
      name: 'App.tsx', 
      path: 'App.tsx', 
      type: 'screen', 
      content: `import React from 'react';\nimport { View, Text, StyleSheet } from 'react-native';\n\nexport default function App() {\n  return (\n    <View style={styles.container}>\n      <Text style={styles.text}>Welcome to your new app.</Text>\n    </View>\n  );\n}\n\nconst styles = StyleSheet.create({\n  container: {\n    flex: 1,\n    backgroundColor: '#000', \n    alignItems: 'center',\n    justifyContent: 'center',\n  },\n  text: {\n    color: '#fff',\n    fontSize: 18,\n    fontWeight: 'bold',\n  },\n});` 
    }
  ]);

  const [history, setHistory] = useState<VFile[][]>([]);
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [activeFileId, setActiveFileId] = useState<string | null>('app-tsx');
  const [theme, setTheme] = useState<ProjectTheme>({
    primary: '#D54AF7',
    secondary: '#5538E0',
    background: '#0a0a0a',
    radius: 12
  });

  const [viewTab, setViewTab] = useState<'design' | 'code' | 'overview' | 'split'>('design');
  const [sidebarTab, setSidebarTab] = useState<'forge' | 'chat' | 'files' | 'theme'>('forge');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('iphone-15');
  const [isLandscape, setIsLandscape] = useState(false);
  const [zoom, setZoom] = useState(0.85);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // History Sync
  const pushToHistory = useCallback((newFiles: VFile[]) => {
    setHistory(prev => {
      const current = prev.slice(0, historyPointer + 1);
      return [...current, newFiles].slice(-20);
    });
    setHistoryPointer(prev => prev + 1);
  }, [historyPointer]);

  const handleUndo = useCallback(() => {
    if (historyPointer > 0) {
      const prevFiles = history[historyPointer - 1];
      setFiles(prevFiles);
      setHistoryPointer(prev => prev - 1);
      toast({ title: "Undo successful" });
    }
  }, [history, historyPointer, toast]);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('forge-project-v2');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setFiles(data.files);
        setProjectName(data.projectName);
        setTheme(data.theme);
        setHistory([data.files]);
        setHistoryPointer(0);
      } catch (e) {}
    } else {
      setHistory([files]);
      setHistoryPointer(0);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('forge-project-v2', JSON.stringify({ files, projectName, theme }));
  }, [files, projectName, theme]);

  const addLog = (msg: string) => setForgeLogs(prev => [...prev.slice(-14), `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleGenerate = async (customPrompt?: string, isClone = false, intent: 'create' | 'refine' = 'create', imageBase64?: string, imagesBase64?: string[]) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim() && !imageBase64 && !imagesBase64?.length) return;
    
    setChatHistory(prev => [...prev, { role: 'user', content: activePrompt || "[Media Input]" }]);
    setPrompt('');
    setIsGenerating(true);
    addLog(intent === 'create' ? "Architecting Project..." : "Refining Logic...");
    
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
      pushToHistory(nextFiles);
      setProjectName(result.projectName);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.explanation }]);
      addLog("Sync Complete.");
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
      toast({ variant: 'destructive', title: "Architect Error", description: err.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);
  const currentDevice = useMemo(() => {
    const d = DEVICE_PRESETS.find(d => d.id === selectedDeviceId) || DEVICE_PRESETS[0];
    return isLandscape ? { ...d, width: d.height, height: d.width } : d;
  }, [selectedDeviceId, isLandscape]);

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden font-body">
      <EditorHeader 
        projectName={projectName} 
        viewTab={viewTab} 
        setViewTab={setViewTab} 
        onBundle={() => {
          const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
          navigator.clipboard.writeText(fullZip);
          toast({ title: "Bundled", description: "Project copied to clipboard." });
        }}
        onBuild={() => setShowTerminal(true)}
        onNewProject={() => {
          if (confirm("Wipe project and start fresh?")) {
            localStorage.removeItem('forge-project-v2');
            window.location.reload();
          }
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[320px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b h-12 shrink-0 bg-card">
            {['forge', 'chat', 'files', 'theme'].map(tab => (
              <button 
                key={tab}
                onClick={() => setSidebarTab(tab as any)} 
                className={cn(
                  "h-12 w-full flex flex-col items-center justify-center gap-1 transition-all", 
                  sidebarTab === tab ? "text-primary border-b-2 border-primary bg-primary/5" : "text-muted-foreground opacity-60 hover:opacity-100"
                )}
              >
                <span className="text-[9px] font-black uppercase tracking-widest">{tab}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-hidden">
            {(sidebarTab === 'forge' || sidebarTab === 'chat') && (
              <SidebarAI 
                activeTab={sidebarTab as 'forge' | 'chat'}
                prompt={prompt} setPrompt={setPrompt}
                isGenerating={isGenerating} 
                onGenerate={handleGenerate}
                logs={forgeLogs}
                chatHistory={chatHistory}
              />
            )}
            {sidebarTab === 'files' && (
              <SidebarFiles 
                files={files} 
                activeFileId={activeFileId} 
                setActiveFileId={setActiveFileId} 
                onDeleteFile={(id) => setFiles(prev => prev.filter(f => f.id !== id))}
                onAddFile={() => {
                  const name = prompt("File name (e.g. Home.tsx):");
                  if (name) {
                    const id = Math.random().toString(36).substr(2, 9);
                    setFiles(prev => [...prev, { id, name, path: `src/${name}`, content: '// New File', type: 'logic' }]);
                    setActiveFileId(id);
                  }
                }}
              />
            )}
            {sidebarTab === 'theme' && <SidebarTheme theme={theme} setTheme={setTheme} onApply={() => handleGenerate("Apply the updated project theme colors and radius to all UI components.", false, 'refine')} />}
          </div>
        </aside>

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
                activeFile={activeFile} 
                isGenerating={isGenerating} 
                currentDevice={currentDevice} 
                zoom={zoom} 
                onDrop={(e) => {
                  const atom = e.dataTransfer.getData('atom');
                  const source = e.dataTransfer.getData('dataSource');
                  const cloud = e.dataTransfer.getData('cloudService');
                  if (atom) handleGenerate(`Add a high-fidelity ${atom} component to the current layout.`, false, 'refine');
                  if (source) handleGenerate(`Connect the ${source} data source to this screen.`, false, 'refine');
                  if (cloud) handleGenerate(`Integrate ${cloud} backend logic into this file.`, false, 'refine');
                }} 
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
            <Terminal logs={terminalLogs} onClose={() => setShowTerminal(false)} onRunCommand={(cmd) => setTerminalLogs(prev => [...prev, `$ ${cmd}`])} />
          )}
        </main>

        <aside className="w-[280px] border-l bg-card flex flex-col shrink-0">
          <InspectorPanel activeFile={activeFile} theme={theme} onRefine={(instruction) => handleGenerate(instruction, false, 'refine')} />
        </aside>
      </div>
      
      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} onAction={(action) => handleGenerate(action, false, 'refine')} />
    </div>
  );
}

    