
"use client";

import { VFile } from '@/app/editor/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Network, 
  ChevronRight, 
  ChevronDown, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock,
  Box,
  Type,
  Layout,
  MousePointer2,
  Cpu,
  Smartphone,
  Layers,
  Search,
  Zap,
  MousePointerClick,
  GripVertical,
  Trash2,
  Copy,
  Plus,
  Edit3,
  Check,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useMemo, useEffect } from 'react';
import { Input } from '@/components/ui/input';

interface SidebarSchematicProps {
  activeFile: VFile | undefined;
  selectedComponentName?: string;
  onSelectComponent?: (name: string) => void;
  onDeleteComponent?: (name: string) => void;
  onDuplicateComponent?: (name: string) => void;
  onRenameComponent?: (oldName: string, newName: string) => void;
}

interface Node {
  id: string;
  name: string;
  type: 'container' | 'layout' | 'component' | 'atom' | 'other';
  children: Node[];
  depth: number;
}

export function SidebarSchematic({ activeFile, selectedComponentName, onSelectComponent, onDeleteComponent, onDuplicateComponent, onRenameComponent }: SidebarSchematicProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [hiddenNodes, setHiddenNodes] = useState<Set<string>>(new Set());
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Dynamic parser to extract nested component hierarchy from JSX
  const rawHierarchy = useMemo(() => {
    if (!activeFile || (activeFile.type !== 'screen' && activeFile.name !== 'App.tsx')) return [];
    
    const content = activeFile.content;
    let idCounter = 0;
    
    const rootNode: Node = { id: 'root', name: 'App Root', type: 'container', depth: 0, children: [] };
    const stack: Node[] = [rootNode];
    
    const tagRegex = /<\/?([A-Z][a-zA-Z0-9.]*)[^>]*>/g;
    let match;
    
    while ((match = tagRegex.exec(content)) !== null) {
      const fullTag = match[0];
      const tagName = match[1];
      if (!tagName) continue;

      const isClosing = fullTag.startsWith('</');
      const isSelfClosing = fullTag.endsWith('/>');

      if (isClosing) {
        if (stack.length > 1) {
          let popIndex = stack.length - 1;
          while (popIndex > 0 && stack[popIndex].name !== tagName) {
             popIndex--;
          }
          if (popIndex > 0) {
             stack.length = popIndex;
          } else {
             stack.pop();
          }
        }
      } else {
        let type: Node['type'] = 'other';
        if (['View', 'SafeAreaView', 'SafeAreaProvider', 'KeyboardAvoidingView'].includes(tagName)) type = 'container';
        else if (['ScrollView', 'FlatList', 'SectionList'].includes(tagName)) type = 'layout';
        else if (['Text', 'Image', 'Icon'].includes(tagName)) type = 'atom';
        else if (['TouchableOpacity', 'Pressable', 'Button'].includes(tagName)) type = 'component';

        const newNode: Node = {
          id: `node-${idCounter++}`,
          name: tagName,
          type: type,
          depth: stack.length,
          children: []
        };

        stack[stack.length - 1].children.push(newNode);

        if (!isSelfClosing) {
          stack.push(newNode);
        }
      }
    }

    return [rootNode];
  }, [activeFile]);

  // Filtered hierarchy based on search term
  const hierarchy = useMemo(() => {
    if (!searchTerm) return rawHierarchy;

    const filterNodes = (nodes: Node[]): Node[] => {
      return nodes.reduce((acc: Node[], node) => {
        const matches = node.name.toLowerCase().includes(searchTerm.toLowerCase());
        const filteredChildren = filterNodes(node.children);
        
        if (matches || filteredChildren.length > 0) {
          acc.push({ ...node, children: filteredChildren });
        }
        return acc;
      }, []);
    };

    return filterNodes(rawHierarchy);
  }, [rawHierarchy, searchTerm]);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedNodes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedNodes(next);
  };

  const toggleVisible = (id: string) => {
    const next = new Set(hiddenNodes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setHiddenNodes(next);
  };

  const startEditing = (node: Node) => {
    setEditingNodeId(node.id);
    setEditValue(node.name);
  };

  const handleRename = (node: Node) => {
    if (editValue && editValue !== node.name && onRenameComponent) {
      onRenameComponent(node.name, editValue);
    }
    setEditingNodeId(null);
  };

  const getIcon = (type: Node['type']) => {
    switch(type) {
      case 'container': return <Smartphone className="w-3 h-3" />;
      case 'layout': return <Layout className="w-3 h-3" />;
      case 'component': return <MousePointerClick className="w-3 h-3" />;
      case 'atom': return <Type className="w-3 h-3" />;
      default: return <Box className="w-3 h-3" />;
    }
  };

  const renderNode = (node: Node) => {
    const isExpanded = expandedNodes.has(node.id) || searchTerm !== "";
    const isHidden = hiddenNodes.has(node.id);
    const isEditing = editingNodeId === node.id;
    const hasChildren = node.children.length > 0;
    const isSelected = selectedComponentName === node.name;

    return (
      <div key={node.id} className="space-y-0.5">
        <div 
          draggable={node.id !== 'root'}
          className={cn(
            "group flex items-center justify-between py-1.5 px-2 rounded-md cursor-pointer transition-all border border-transparent",
            "hover:bg-white/5",
            isSelected && "bg-primary/20 border-primary/20",
            isHidden && "opacity-40",
            "active:cursor-grabbing",
            isEditing && "bg-primary/10 border-primary/20"
          )}
          style={{ paddingLeft: `${node.depth * 12 + 8}px` }}
          onClick={() => onSelectComponent?.(node.name)}
        >
          <div className="flex items-center gap-1.5 overflow-hidden flex-1">
            {node.id !== 'root' && (
              <GripVertical className="w-3 h-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100 cursor-grab" />
            )}
            <button 
              onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }}
              className={cn("w-4 h-4 flex items-center justify-center transition-transform hover:bg-white/10 rounded shrink-0", !hasChildren && "opacity-0")}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3 text-muted-foreground" /> : <ChevronRight className="w-3 h-3 text-muted-foreground" />}
            </button>
            <div className={cn(
              "w-5 h-5 rounded flex items-center justify-center transition-colors shrink-0",
              node.id === 'root' ? "text-primary" : (isSelected ? "text-primary" : "text-muted-foreground group-hover:text-primary")
            )}>
              {getIcon(node.type)}
            </div>
            {isEditing ? (
              <div className="flex items-center gap-1 flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                <Input 
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename(node);
                    if (e.key === 'Escape') setEditingNodeId(null);
                  }}
                  className="h-6 text-[10px] bg-black/40 border-white/10 rounded-md px-1.5 py-0 min-w-0"
                />
                <button onClick={() => handleRename(node)} className="p-1 text-primary hover:bg-primary/20 rounded">
                  <Check className="w-3 h-3" />
                </button>
                <button onClick={() => setEditingNodeId(null)} className="p-1 text-muted-foreground hover:bg-white/10 rounded">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <span className={cn(
                "text-[10px] font-medium tracking-tight truncate",
                (node.id === 'root' || isSelected) ? "text-primary font-bold" : "text-white/80 group-hover:text-white",
                searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase()) && "bg-primary/20 text-primary px-1 rounded"
              )}>
                {node.name}
              </span>
            )}
          </div>
          
          {!isEditing && (
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={(e) => { e.stopPropagation(); startEditing(node); }} 
                className="p-1 text-muted-foreground hover:text-primary"
                title="Rename"
              >
                <Edit3 className="w-3 h-3" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDuplicateComponent?.(node.name); }} 
                className="p-1 text-muted-foreground hover:text-sky-400"
                title="Duplicate"
              >
                <Copy className="w-3 h-3" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); toggleVisible(node.id); }} 
                className="p-1 text-muted-foreground hover:text-primary"
                title="Toggle Visibility"
              >
                {isHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
              {node.id !== 'root' && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteComponent?.(node.name); }} 
                  className="p-1 text-muted-foreground hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="relative flex flex-col gap-0.5">
            <div className="absolute left-[20px] top-0 bottom-2 w-[1px] bg-white/5" style={{ marginLeft: `${node.depth * 12}px` }} />
            {node.children.map(renderNode)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#080808]">
      <div className="p-4 flex flex-col gap-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" /> Widget Tree
            </h3>
            <p className="text-[8px] font-bold uppercase text-muted-foreground/40 tracking-widest">Interactive Hierarchy</p>
          </div>
          <button 
            onClick={() => setShowSearch(!showSearch)}
            className={cn(
              "p-2 rounded-xl transition-all",
              showSearch ? "bg-primary/20 text-primary" : "bg-white/5 hover:bg-white/10 text-muted-foreground"
            )}
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {showSearch && (
          <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
            <Input 
              autoFocus
              placeholder="Filter components..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8 pl-8 text-[10px] bg-white/[0.03] border-white/5 rounded-lg focus-visible:ring-primary/20"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground/40 hover:text-white"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {hierarchy.length > 0 && hierarchy[0].children.length > 0 ? (
            hierarchy.map(renderNode)
          ) : hierarchy.length > 0 ? (
            <div className="space-y-4">
              {renderNode(hierarchy[0])}
              <div className="px-10 py-8 text-center border border-dashed border-white/5 rounded-2xl mx-2">
                <Zap className="w-8 h-8 text-primary/20 mx-auto mb-3" />
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 leading-relaxed">
                  {searchTerm ? "No components found" : "Drag atoms to populate your widget tree"}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4">
              <Layers className="w-12 h-12" />
              <p className="text-[9px] font-black uppercase tracking-widest">Scanning Code...</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
