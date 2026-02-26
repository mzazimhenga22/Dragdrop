
"use client";

import { useState, useEffect, useCallback } from 'react';
import { generateUILayoutFromPrompt } from '@/ai/flows/generate-ui-layout-from-prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Download, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Undo2, 
  Redo2,
  MousePointer2,
  Settings2,
  Type,
  Palette,
  Maximize2,
  Plus,
  Trash2,
  Layers,
  Search,
  Box,
  Eye,
  Code2,
  ChevronRight,
  ChevronDown,
  Layout,
  Component,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Types derived from UiComponentSchema
interface UIComponent {
  id: string; // Internal unique ID for tracking
  type: string;
  text?: string;
  src?: string;
  href?: string;
  className?: string;
  style?: Record<string, string>;
  children?: UIComponent[];
}

export default function EditorPage() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [layout, setLayout] = useState<UIComponent[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeRightTab, setActiveRightTab] = useState('design');
  
  // Find element recursively
  const findElement = useCallback((elements: UIComponent[], id: string): UIComponent | null => {
    for (const el of elements) {
      if (el.id === id) return el;
      if (el.children) {
        const found = findElement(el.children, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const selectedElement = selectedElementId ? findElement(layout, selectedElementId) : null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateUILayoutFromPrompt({ prompt });
      const addIds = (items: any[]): UIComponent[] => {
        return items.map((item) => ({
          ...item,
          id: Math.random().toString(36).substr(2, 9),
          children: item.children ? addIds(item.children) : [],
        }));
      };
      setLayout(addIds(result.layout));
      toast({ title: "UI Forged Successfully", description: "Your AI-generated layout is ready for fine-tuning." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Generation Failed", description: "The forge encountered an error. Please try a different prompt." });
    } finally {
      setIsGenerating(false);
    }
  };

  const updateElement = (id: string, updates: Partial<UIComponent>) => {
    const updateRecursive = (elements: UIComponent[]): UIComponent[] => {
      return elements.map((el) => {
        if (el.id === id) return { ...el, ...updates };
        if (el.children) return { ...el, children: updateRecursive(el.children) };
        return el;
      });
    };
    setLayout(updateRecursive(layout));
  };

  const updateStyle = (id: string, styleKey: string, value: string) => {
    const element = findElement(layout, id);
    if (!element) return;
    updateElement(id, {
      style: { ...element.style, [styleKey]: value }
    });
  };

  const deleteElement = (id: string) => {
    const filterRecursive = (elements: UIComponent[]): UIComponent[] => {
      return elements
        .filter((el) => el.id !== id)
        .map((el) => ({
          ...el,
          children: el.children ? filterRecursive(el.children) : [],
        }));
    };
    setLayout(filterRecursive(layout));
    setSelectedElementId(null);
  };

  const handleExport = () => {
    const serialize = (elements: UIComponent[]): string => {
      return elements.map(el => {
        const styleStr = el.style ? Object.entries(el.style).map(([k, v]) => `${k.replace(/[A-Z]/g, m => "-" + m.toLowerCase())}: ${v}`).join('; ') : '';
        const childrenStr = el.children ? serialize(el.children) : (el.text || '');
        const attrStr = [
          el.className ? `class="${el.className}"` : '',
          styleStr ? `style="${styleStr}"` : '',
          el.src ? `src="${el.src}"` : '',
          el.href ? `href="${el.href}"` : ''
        ].filter(Boolean).join(' ');
        
        return `<${el.type} ${attrStr}>${childrenStr}</${el.type}>`;
      }).join('\n');
    };

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #201B22; color: white; }
  </style>
</head>
<body>
  ${serialize(layout)}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'forge-ai-export.html';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Project Exported", description: "Static HTML/CSS files have been downloaded." });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Top Navigation / Toolbar */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 pr-4 border-r border-border/50">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
               <Zap className="w-5 h-5 text-white fill-white" />
             </div>
             <span className="font-bold text-sm tracking-tight hidden lg:block">FORGE AI STUDIO</span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted/50"><Undo2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted/50"><Redo2 className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/20 p-1 rounded-xl border border-border/50">
          <Button 
            variant={viewportWidth === 'desktop' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-3 rounded-lg text-xs", viewportWidth === 'desktop' && "bg-card shadow-sm")}
            onClick={() => setViewportWidth('desktop')}
          >
            <Monitor className="h-3.5 w-3.5 mr-2" /> Desktop
          </Button>
          <Button 
            variant={viewportWidth === 'tablet' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-3 rounded-lg text-xs", viewportWidth === 'tablet' && "bg-card shadow-sm")}
            onClick={() => setViewportWidth('tablet')}
          >
            <Tablet className="h-3.5 w-3.5 mr-2" /> Tablet
          </Button>
          <Button 
            variant={viewportWidth === 'mobile' ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-8 px-3 rounded-lg text-xs", viewportWidth === 'mobile' && "bg-card shadow-sm")}
            onClick={() => setViewportWidth('mobile')}
          >
            <Smartphone className="h-3.5 w-3.5 mr-2" /> Mobile
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="h-9 px-4 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary rounded-lg transition-all">
            <Eye className="w-4 h-4 mr-2" /> Preview
          </Button>
          <Button size="sm" className="h-9 px-4 bg-primary hover:bg-primary/90 rounded-lg shadow-lg shadow-primary/10" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Assets & AI */}
        <aside className="w-[300px] border-r bg-card flex flex-col shrink-0">
          <Tabs defaultValue="ai" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-12 border-b border-border/50 px-2 gap-2">
              <TabsTrigger value="ai" className="text-[11px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50 px-4">AI Forge</TabsTrigger>
              <TabsTrigger value="layers" className="text-[11px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50 px-4">Layers</TabsTrigger>
              <TabsTrigger value="assets" className="text-[11px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50 px-4">Assets</TabsTrigger>
            </TabsList>

            <TabsContent value="ai" className="flex-1 flex flex-col p-5 gap-6 overflow-hidden">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Project Intent</label>
                  <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                </div>
                <Textarea 
                  placeholder="e.g. A sleek, dark portfolio for a creative agency with 3D-inspired cards and a purple glow effect..." 
                  className="min-h-[160px] resize-none bg-muted/10 border-border/50 focus-visible:ring-primary focus-visible:ring-offset-0 text-sm leading-relaxed"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
              <Button 
                className="w-full bg-primary hover:bg-primary/90 h-12 font-bold rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]" 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                    FORGING...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2 fill-current" /> GENERATE SITE
                  </>
                )}
              </Button>

              <div className="space-y-4 pt-4 border-t border-border/30">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Base Components</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'Section', icon: <Layout className="w-4 h-4" /> },
                    { name: 'Grid', icon: <Box className="w-4 h-4" /> },
                    { name: 'Hero', icon: <Sparkles className="w-4 h-4" /> },
                    { name: 'Navbar', icon: <Monitor className="w-4 h-4" /> },
                    { name: 'Feature', icon: <Component className="w-4 h-4" /> },
                    { name: 'Button', icon: <MousePointer2 className="w-4 h-4" /> },
                  ].map(item => (
                    <div key={item.name} className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/50 bg-muted/5 hover:bg-muted/20 cursor-pointer group transition-all duration-200">
                      <div className="w-9 h-9 rounded-lg bg-muted/10 flex items-center justify-center mb-2 group-hover:bg-primary/20 group-hover:text-primary group-hover:scale-110 transition-all">
                        {item.icon}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-tighter opacity-70 group-hover:opacity-100">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="layers" className="flex-1 overflow-auto p-2">
              <div className="flex items-center gap-2 px-3 py-2 bg-muted/10 rounded-lg mb-4 border border-border/30">
                <Search className="w-3.5 h-3.5 text-muted-foreground" />
                <input className="bg-transparent text-xs w-full focus:outline-none" placeholder="Search components..." />
              </div>
              <ScrollArea className="h-full">
                {layout.length === 0 ? (
                  <div className="p-10 text-center">
                    <Layers className="w-10 h-10 mx-auto mb-4 opacity-10" />
                    <p className="text-xs text-muted-foreground italic">Forge a layout to see layers</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {layout.map(el => (
                      <LayerItem key={el.id} element={el} selectedId={selectedElementId} onSelect={setSelectedElementId} depth={0} />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Main Canvas Area */}
        <main className="flex-1 bg-[#1A161C] relative overflow-auto p-16 canvas-grid flex justify-center items-start">
          <div 
            className={cn(
              "bg-white shadow-[0_0_100px_rgba(0,0,0,0.5)] transition-all duration-500 min-h-[90vh] origin-top rounded-sm",
              viewportWidth === 'desktop' && "w-full max-w-[1280px]",
              viewportWidth === 'tablet' && "w-[768px]",
              viewportWidth === 'mobile' && "w-[390px]"
            )}
            onClick={() => setSelectedElementId(null)}
          >
            <div className="relative w-full h-full min-h-[90vh] text-black overflow-hidden bg-white">
              {layout.length > 0 ? (
                layout.map(comp => (
                  <ElementRenderer 
                    key={comp.id} 
                    component={comp} 
                    selectedId={selectedElementId} 
                    onSelect={(e, id) => {
                      e.stopPropagation();
                      setSelectedElementId(id);
                    }} 
                  />
                ))
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl animate-pulse" />
                    <div className="w-24 h-24 rounded-[2rem] bg-card border-2 border-primary/20 flex items-center justify-center relative z-10">
                      <Zap className="w-10 h-10 text-primary" />
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xl font-bold text-foreground tracking-tight">The Studio is Ready</p>
                    <p className="text-sm max-w-[280px] leading-relaxed">Enter a prompt in the left panel to begin forging your vision.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Canvas Labels */}
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur border border-border/50 px-4 py-2 rounded-full flex items-center gap-4 text-[10px] font-bold tracking-widest uppercase opacity-50">
             <span>Viewport: {viewportWidth}</span>
             <Separator orientation="vertical" className="h-4" />
             <span>Status: Ready</span>
          </div>
        </main>

        {/* Right Sidebar: Inspector */}
        <aside className="w-[320px] border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b border-border/50 flex items-center px-2">
             <Tabs value={activeRightTab} onValueChange={setActiveRightTab} className="w-full">
               <TabsList className="w-full bg-transparent h-10 p-0">
                 <TabsTrigger value="design" className="flex-1 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50">Design</TabsTrigger>
                 <TabsTrigger value="inspect" className="flex-1 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-muted/50">Code</TabsTrigger>
               </TabsList>
             </Tabs>
          </div>

          <ScrollArea className="flex-1">
            {!selectedElement ? (
              <div className="p-12 text-center text-sm text-muted-foreground h-full flex flex-col justify-center items-center gap-4 opacity-50">
                <MousePointer2 className="w-10 h-10" />
                <p className="max-w-[200px]">Select an element to inspect and modify properties</p>
              </div>
            ) : (
              <div className="p-5 space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Header info */}
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                        <Component className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-xs uppercase tracking-widest">{selectedElement.type}</span>
                   </div>
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteElement(selectedElement.id)}>
                      <Trash2 className="h-4 w-4" />
                   </Button>
                </div>

                {/* Content Section */}
                <div className="space-y-4">
                  <SectionTitle title="Content" icon={<Type className="w-3 h-3" />} />
                  
                  {selectedElement.text !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Text</label>
                      <Textarea 
                        value={selectedElement.text} 
                        onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                        className="text-xs bg-muted/10 border-border/50 min-h-[80px]"
                      />
                    </div>
                  )}

                  {selectedElement.src !== undefined && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Image URL</label>
                      <Input 
                        value={selectedElement.src} 
                        onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                        className="text-xs h-9 bg-muted/10 border-border/50"
                      />
                    </div>
                  )}
                </div>

                <Separator className="opacity-30" />

                {/* Styling Section */}
                <div className="space-y-6">
                   <SectionTitle title="Appearance" icon={<Palette className="w-3 h-3" />} />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Background</label>
                        <div className="flex gap-2">
                          <input 
                            type="color" 
                            className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                            value={selectedElement.style?.backgroundColor || '#ffffff'}
                            onChange={(e) => updateStyle(selectedElement.id, 'backgroundColor', e.target.value)}
                          />
                          <Input 
                            value={selectedElement.style?.backgroundColor || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'backgroundColor', e.target.value)}
                            className="h-8 text-[10px] bg-muted/10 border-border/50 font-mono"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Text Color</label>
                         <div className="flex gap-2">
                          <input 
                            type="color" 
                            className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                            value={selectedElement.style?.color || '#000000'}
                            onChange={(e) => updateStyle(selectedElement.id, 'color', e.target.value)}
                          />
                          <Input 
                            value={selectedElement.style?.color || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'color', e.target.value)}
                            className="h-8 text-[10px] bg-muted/10 border-border/50 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter flex items-center gap-1">
                            <Maximize2 className="w-3 h-3" /> Padding
                          </label>
                          <Input 
                            value={selectedElement.style?.padding || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'padding', e.target.value)}
                            className="h-8 text-xs bg-muted/10 border-border/50"
                            placeholder="e.g. 20px"
                          />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter flex items-center gap-1">
                            Radius
                          </label>
                          <Input 
                            value={selectedElement.style?.borderRadius || ''} 
                            onChange={(e) => updateStyle(selectedElement.id, 'borderRadius', e.target.value)}
                            className="h-8 text-xs bg-muted/10 border-border/50"
                            placeholder="e.g. 8px"
                          />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Layout Utility (Tailwind)</label>
                      <Textarea 
                        value={selectedElement.className || ''} 
                        onChange={(e) => updateElement(selectedElement.id, { className: e.target.value })}
                        className="text-[11px] bg-muted/10 border-border/50 min-h-[100px] leading-relaxed font-mono"
                        placeholder="e.g. flex items-center justify-between..."
                      />
                    </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

function SectionTitle({ title, icon }: { title: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="p-1 rounded bg-muted/50">
        {icon}
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{title}</span>
    </div>
  );
}

function LayerItem({ element, selectedId, onSelect, depth }: { element: UIComponent, selectedId: string | null, onSelect: (id: string) => void, depth: number }) {
  const isSelected = selectedId === element.id;
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = element.children && element.children.length > 0;

  return (
    <div className="space-y-0.5">
      <div 
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-xs transition-all duration-150 group",
          isSelected ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-muted/50"
        )}
        style={{ paddingLeft: `${(depth * 16) + 12}px` }}
        onClick={() => onSelect(element.id)}
      >
        {hasChildren ? (
          <button 
            onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
            className="hover:bg-white/10 rounded"
          >
            {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        ) : (
          <div className="w-3" />
        )}
        <Layers className={cn("w-3.5 h-3.5", isSelected ? "text-primary-foreground" : "text-primary opacity-60 group-hover:opacity-100")} />
        <span className="truncate font-medium">{element.type}</span>
      </div>
      {hasChildren && isOpen && (
        <div className="mt-0.5">
          {element.children!.map(child => (
            <LayerItem key={child.id} element={child} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function ElementRenderer({ component, selectedId, onSelect }: { component: UIComponent, selectedId: string | null, onSelect: (e: React.MouseEvent, id: string) => void }) {
  const isSelected = selectedId === component.id;
  const Tag = component.type as any;
  
  const style = component.style || {};

  return (
    <Tag
      className={cn(
        component.className,
        "relative transition-all duration-200",
        isSelected ? "selected-element" : "hover-element"
      )}
      style={style}
      src={component.src}
      href={component.href}
      onClick={(e: React.MouseEvent) => onSelect(e, component.id)}
    >
      {component.text}
      {component.children && component.children.map(child => (
        <ElementRenderer key={child.id} component={child} selectedId={selectedId} onSelect={onSelect} />
      ))}
    </Tag>
  );
}
