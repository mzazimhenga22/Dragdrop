"use client";

import { useState, useCallback, useMemo } from 'react';
import { generateProjectFromPrompt } from '@/ai/flows/generate-ui-layout-from-prompt';
import { refineUILayout } from '@/ai/flows/refine-ui-layout';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Sparkles, FolderOpen, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { VFile, DEVICE_PRESETS } from './types';
import { EditorHeader } from '@/components/editor/header';
import { SidebarAI } from '@/components/editor/sidebar-ai';
import { SidebarFiles } from '@/components/editor/sidebar-files';
import { DeviceControls } from '@/components/editor/device-controls';
import { CanvasDesign } from '@/components/editor/canvas-design';
import { CanvasCode } from '@/components/editor/canvas-code';
import { CanvasOverview } from '@/components/editor/canvas-overview';

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [forgeLogs, setForgeLogs] = useState<string[]>([]);
  
  const [projectName, setProjectName] = useState('New Mobile Project');
  const [files, setFiles] = useState<VFile[]>([
    { id: 'pkg', name: 'package.json', path: 'package.json', type: 'json', content: JSON.stringify({
      name: "new-expo-app",
      version: "1.0.0",
      dependencies: {
        "expo": "~55.0.0",
        "react": "18.3.1",
        "react-native": "0.76.1",
        "expo-status-bar": "~2.0.0"
      }
    }, null, 2) },
    { id: 'app-json', name: 'app.json', path: 'app.json', type: 'json', content: JSON.stringify({ expo: { name: "New App", slug: "new-app", version: "1.0.0", sdkVersion: "55.0.0" } }, null, 2) }
  ]);
  const [activeFileId, setActiveFileId] = useState<string | null>('pkg');
  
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
    addLog(isClone ? `Cloning ${githubUrl}...` : "Contacting Gemini Forge...");
    
    try {
      const result = await generateProjectFromPrompt({ 
        prompt: prompt || (isClone ? `Analyze and extend repo: ${githubUrl}` : ''),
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
      toast({ variant: "destructive", title: "Forge Failed", description: "Gemini is busy." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineWithAtom = async (atomName: string, atomDeps: Record<string, string>) => {
    if (!activeFile) {
      toast({ variant: "destructive", title: "Select a File", description: "Open a source file to refine." });
      return;
    }

    setIsGenerating(true);
    addLog(`Integrating ${atomName}...`);
    
    try {
      if (Object.keys(atomDeps).length > 0) {
        updatePackageJson(atomDeps);
      }
      
      const result = await refineUILayout({
        currentFileContent: activeFile.content,
        refinementPrompt: `Add a ${atomName} component or native logic with appropriate styling. Ensure it fits naturally and is well-formatted.`
      });

      setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: result.updatedContent } : f));
      addLog(`${atomName} Integrated.`);
      toast({ title: "Module Added", description: `${atomName} integrated.` });
    } catch (err) {
      addLog("ERROR: Refinement failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const name = e.dataTransfer.getData('atomName');
    const depsString = e.dataTransfer.getData('atomDeps');
    if (name && depsString) {
      handleRefineWithAtom(name, JSON.parse(depsString));
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden">
      <EditorHeader 
        projectName={projectName} 
        viewTab={viewTab} 
        setViewTab={setViewTab} 
        onBundle={() => {
          const fullZip = files.map(f => `// FILE: ${f.path}\n${f.content}`).join('\n\n');
          navigator.clipboard.writeText(fullZip);
          toast({ title: "Project Bundled", description: "Files copied." });
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-[300px] border-r bg-card flex flex-col shrink-0">
          <div className="flex items-center justify-around border-b border-border/50 h-12">
            {[
              { id: 'ai', icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'files', icon: <FolderOpen className="w-3.5 h-3.5" /> },
              { id: 'theme', icon: <Palette className="w-3.5 h-3.5" /> }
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
              <SidebarAI 
                prompt={prompt} setPrompt={setPrompt}
                githubUrl={githubUrl} setGithubUrl={setGithubUrl}
                isGenerating={isGenerating} onGenerate={handleGenerate}
                logs={forgeLogs}
              />
            )}
            {sidebarTab === 'files' && (
              <SidebarFiles files={files} activeFileId={activeFileId} setActiveFileId={setActiveFileId} />
            )}
          </ScrollArea>
        </aside>

        <main className="flex-1 bg-[#0a0a0a] relative overflow-hidden flex flex-col">
          <DeviceControls 
            selectedDeviceId={selectedDeviceId} setSelectedDeviceId={setSelectedDeviceId}
            isLandscape={isLandscape} setIsLandscape={setIsLandscape}
            currentDevice={currentDevice}
          />

          <div className="flex-1 relative overflow-hidden flex flex-col">
            {viewTab === 'design' && (
              <CanvasDesign activeFile={activeFile} isGenerating={isGenerating} currentDevice={currentDevice} onDrop={onDrop} />
            )}

            {viewTab === 'code' && (
              <CanvasCode activeFile={activeFile} />
            )}
            
            {viewTab === 'overview' && (
              <CanvasOverview files={files} setActiveFileId={setActiveFileId} onAddModule={() => setSidebarTab('ai')} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
