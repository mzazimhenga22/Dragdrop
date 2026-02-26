"use client";

import { useState, useEffect, useRef } from 'react';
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
  Play,
  Layers,
  Search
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
  
  // Flatten layout to find selected element easily
  const findElement = (elements: UIComponent[], id: string): UIComponent | null => {
    for (const el of elements) {
      if (el.id === id) return el;
      if (el.children) {
        const found = findElement(el.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedElement = selectedElementId ? findElement(layout, selectedElementId) : null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateUILayoutFromPrompt({ prompt });
      // Add unique IDs recursively
      const addIds = (items: any[]): UIComponent[] => {
        return items.map((item) => ({
          ...item,
          id: Math.random().toString(36).substr(2, 9),
          children: item.children ? addIds(item.children) : [],
        }));
      };
      setLayout(addIds(result.layout));
      toast({ title: "UI Generated Successfully", description: "Your new layout is ready for editing." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Generation Failed", description: "There was an error generating your UI." });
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
    // Basic HTML export logic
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

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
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
    toast({ title: "Project Exported", description: "Your site files are ready." });
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground overflow-hidden">
      {/* Top Toolbar */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0 z-30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 pr-4 border-r">
             <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
               <Sparkles className="w-5 h-5 text-white" />
             </div>
             <span className="font-bold text-sm hidden sm:block">ForgeAI Studio</span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8"><Undo2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8"><Redo2 className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-lg">
          <Button 
            variant={viewportWidth === 'desktop' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="h-8 px-3"
            onClick={() => setViewportWidth('desktop')}
          >
            <Monitor className="h-4 w-4 mr-2" /> Desktop
          </Button>
          <Button 
            variant={viewportWidth === 'tablet' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="h-8 px-3"
            onClick={() => setViewportWidth('tablet')}
          >
            <Tablet className="h-4 w-4 mr-2" /> Tablet
          </Button>
          <Button 
            variant={viewportWidth === 'mobile' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="h-8 px-3"
            onClick={() => setViewportWidth('mobile')}
          >
            <Smartphone className="h-4 w-4 mr-2" /> Mobile
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex border-primary/20 hover:bg-primary/5 text-primary">
            Preview
          </Button>
          <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Components & AI Generation */}
        <aside className="w-72 border-r bg-card flex flex-col shrink-0">
          <Tabs defaultValue="ai" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-12 border-b px-2 gap-2">
              <TabsTrigger value="ai" className="text-xs data-[state=active]:bg-muted/50">AI Builder</TabsTrigger>
              <TabsTrigger value="layers" className="text-xs data-[state=active]:bg-muted/50">Layers</TabsTrigger>
            </TabsList>

            <TabsContent value="ai" className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Project Brief</label>
                <Textarea 
                  placeholder="Describe the website you want to build (e.g. A dark themed portfolio for a designer with a sleek hero section and project grid)..." 
                  className="min-h-[140px] resize-none bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
              <Button 
                className="w-full bg-primary hover:bg-primary/90 h-11" 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Forging UI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" /> Generate Layout
                  </>
                )}
              </Button>

              <Separator className="my-2" />

              <div className="flex-1 overflow-auto">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Common Elements</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Section', 'Hero', 'Navbar', 'Feature', 'Card', 'Button', 'Footer', 'Grid'].map(item => (
                    <div key={item} className="flex flex-col items-center justify-center p-3 rounded-lg border bg-muted/10 hover:bg-muted/30 cursor-pointer group transition-colors">
                      <div className="w-8 h-8 rounded bg-muted flex items-center justify-center mb-1 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="layers" className="flex-1 overflow-auto p-2">
              <div className="flex items-center gap-2 px-2 py-1 bg-muted/20 rounded-md mb-2">
                <Search className="w-3 h-3 text-muted-foreground" />
                <input className="bg-transparent text-xs w-full focus:outline-none" placeholder="Search layers..." />
              </div>
              <ScrollArea className="h-full">
                {layout.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground italic">No layers yet. Use the AI Builder to get started.</div>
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
        <main className="flex-1 bg-muted/40 relative overflow-auto p-12 canvas-grid flex justify-center items-start">
          <div 
            className={cn(
              "bg-white shadow-2xl transition-all duration-300 min-h-[800px] origin-top",
              viewportWidth === 'desktop' && "w-full max-w-[1200px]",
              viewportWidth === 'tablet' && "w-[768px]",
              viewportWidth === 'mobile' && "w-[375px]"
            )}
            onClick={() => setSelectedElementId(null)}
          >
            <div className="relative w-full h-full min-h-[800px] text-black">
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
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-muted/20 flex items-center justify-center">
                    <Sparkles className="w-10 h-10" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-medium text-foreground">Canvas is empty</p>
                    <p className="text-sm">Describe a UI in the sidebar to start generating</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Right Sidebar: Properties & Styles */}
        <aside className="w-80 border-l bg-card flex flex-col shrink-0">
          <div className="h-12 border-b flex items-center px-4 justify-between">
            <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Settings2 className="w-3 h-3" /> Properties
            </span>
            {selectedElement && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => deleteElement(selectedElement.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          <ScrollArea className="flex-1">
            {!selectedElement ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                <MousePointer2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
                Select an element on the canvas to edit its properties
              </div>
            ) : (
              <div className="p-4 space-y-6">
                {/* Element Type */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Type</label>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/20 border text-sm font-medium">
                    <Layers className="w-3 h-3 text-primary" /> {selectedElement.type.toUpperCase()}
                  </div>
                </div>

                {/* Content Editing */}
                {selectedElement.text !== undefined && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                      <Type className="w-3 h-3" /> Text Content
                    </label>
                    <Input 
                      value={selectedElement.text} 
                      onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                      className="text-sm bg-muted/10 border-muted"
                    />
                  </div>
                )}

                {selectedElement.src !== undefined && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                      Image Source
                    </label>
                    <Input 
                      value={selectedElement.src} 
                      onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                      className="text-sm bg-muted/10 border-muted"
                    />
                  </div>
                )}

                <Separator />

                {/* Styling */}
                <div className="space-y-4">
                   <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                      <Palette className="w-3 h-3" /> Visual Styles
                    </label>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground">Background</label>
                        <div className="flex gap-2">
                          <div className="w-8 h-8 rounded border cursor-pointer" style={{ backgroundColor: selectedElement.style?.backgroundColor || '#ffffff' }} />
                          <Input 
                            value={selectedElement.style?.backgroundColor || ''} 
                            onChange={(e) => updateElement(selectedElement.id, { 
                              style: { ...selectedElement.style, backgroundColor: e.target.value } 
                            })}
                            className="h-8 text-xs bg-muted/10"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground">Text Color</label>
                         <div className="flex gap-2">
                          <div className="w-8 h-8 rounded border cursor-pointer" style={{ backgroundColor: selectedElement.style?.color || '#000000' }} />
                          <Input 
                            value={selectedElement.style?.color || ''} 
                            onChange={(e) => updateElement(selectedElement.id, { 
                              style: { ...selectedElement.style, color: e.target.value } 
                            })}
                            className="h-8 text-xs bg-muted/10"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Maximize2 className="w-3 h-3" /> Padding (px)
                        </label>
                        <Input 
                          value={selectedElement.style?.padding || ''} 
                          onChange={(e) => updateElement(selectedElement.id, { 
                            style: { ...selectedElement.style, padding: e.target.value } 
                          })}
                          className="h-8 text-xs bg-muted/10"
                        />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] text-muted-foreground">Class Names (Tailwind)</label>
                      <Textarea 
                        value={selectedElement.className || ''} 
                        onChange={(e) => updateElement(selectedElement.id, { className: e.target.value })}
                        className="text-xs bg-muted/10 border-muted min-h-[80px]"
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

function LayerItem({ element, selectedId, onSelect, depth }: { element: UIComponent, selectedId: string | null, onSelect: (id: string) => void, depth: number }) {
  const isSelected = selectedId === element.id;
  return (
    <div className="space-y-1">
      <div 
        className={cn(
          "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer text-xs transition-colors",
          isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted/50"
        )}
        style={{ paddingLeft: `${(depth * 12) + 8}px` }}
        onClick={() => onSelect(element.id)}
      >
        <Layers className={cn("w-3 h-3", isSelected ? "text-primary-foreground" : "text-primary")} />
        <span className="truncate">{element.type}</span>
      </div>
      {element.children && element.children.map(child => (
        <LayerItem key={child.id} element={child} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
      ))}
    </div>
  );
}

function ElementRenderer({ component, selectedId, onSelect }: { component: UIComponent, selectedId: string | null, onSelect: (e: React.MouseEvent, id: string) => void }) {
  const isSelected = selectedId === component.id;
  const Tag = component.type as any;
  
  // Clean up styles to match React's camelCase but we assume they might be in any format from AI
  const style = component.style || {};

  return (
    <Tag
      className={cn(
        component.className,
        "relative",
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
