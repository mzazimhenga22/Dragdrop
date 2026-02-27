"use client";

import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import * as Babel from '@babel/standalone';
import * as RNW from 'react-native-web';
import { 
  Search, 
  Bell, 
  Home, 
  Heart, 
  User, 
  Play, 
  Info as InfoIcon, 
  ArrowLeft,
  Circle,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VFile } from '@/app/editor/types';
import { get, set } from 'idb-keyval';

interface LiveRendererProps {
  code: string;
  files?: VFile[];
  selectedAtomId?: string | null;
  onSelectAtom?: (id: string) => void;
  onError?: (error: string) => void;
}

const moduleCache: Record<string, any> = {};

// Ensure code has line breaks if it's single-line to prevent Babel from commenting everything out if // is present.
const ensureLineBreaks = (c: string) => c.includes('\n') ? c : c.replace(/;/g, ';\n');

// --- Helpers for Resilient Stubbing ---
const createStubComponent = (name: string) => {
  const Stub: React.FC<any> = (props: any) => (
    <div className="p-2 border border-dashed border-white/20 text-[8px] text-white/40 uppercase">
      {name} (Stub)
    </div>
  );
  Stub.displayName = name;
  return Stub;
};

// Returns an object that acts like a module, returning stubs for missing components.
// It is itself a function to handle cases where it's called (e.g. API methods).
const createResilientModule = (name: string): any => {
  const target = function resilientStub() {
    return createResilientModule(`${name}()`);
  };

  const StubComponent = createStubComponent(name);
  
  Object.assign(target, {
    default: StubComponent,
    __esModule: true,
    displayName: `Resilient(${name})`,
    results: [],
    items: [],
    data: []
  });
  
  return new Proxy(target, {
    get: (t: any, p) => {
      if (p in t) return t[p];
      
      if (typeof p === 'string') {
        // React-specific properties should return undefined to avoid confusing React
        if (['prototype', '$$typeof', 'displayName', 'childContextTypes', 'contextTypes', 'defaultProps', 'propTypes', 'isReactComponent'].includes(p)) {
          return undefined;
        }
        
        // Disable thenable behavior to allow 'await' to resolve to the module itself.
        // This prevents infinite loops while allowing data.results access after await.
        if (p === 'then') return undefined;

        if (/^[A-Z]/.test(p)) {
          return createStubComponent(`${name}.${p}`);
        }
        
        // Return another resilient object for nested property access (e.g., Theme.colors)
        return createResilientModule(`${name}.${p}`);
      }
      return t[p];
    }
  });
};

// --- Error Boundary for Runtime Component Errors ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-red-500/5 h-full overflow-auto">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4 shrink-0" />
          <h3 className="text-xs font-black uppercase text-red-500 tracking-widest">Component Render Error</h3>
          <pre className="mt-4 p-4 bg-black/40 rounded-xl text-[10px] font-mono text-red-400/80 max-w-full overflow-auto text-left leading-relaxed">
            {this.state.error?.message || "An error occurred while rendering the component."}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Stateful Navigation Stubs ---
const NavigationContext = createContext<{
  currentRoute: string;
  setRoute: (name: string) => void;
  stack: string[];
  push: (name: string) => void;
  pop: () => void;
}>({
  currentRoute: 'Home',
  setRoute: () => {},
  stack: ['Home'],
  push: () => {},
  pop: () => {},
});

const NavigationProvider = ({ children }: { children: React.ReactNode }) => {
  const [stack, setStack] = useState(['Home']);
  const currentRoute = stack[stack.length - 1];

  const push = (name: string) => setStack(prev => [...prev, name]);
  const pop = () => setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const setRoute = (name: string) => setStack([name]);

  return (
    <NavigationContext.Provider value={{ currentRoute, setRoute, stack, push, pop }}>
      {children}
    </NavigationContext.Provider>
  );
};

const STUBS: Record<string, any> = {
  '@react-navigation/native': {
    NavigationContainer: ({ children }: any) => <NavigationProvider>{children}</NavigationProvider>,
    useNavigation: () => {
      const { push, pop, setRoute } = useContext(NavigationContext);
      return { navigate: push, goBack: pop, reset: (o: any) => setRoute(o.routes[0].name) };
    },
    useRoute: () => {
      const { currentRoute } = useContext(NavigationContext);
      return { name: currentRoute, params: {} };
    },
  },
  '@react-navigation/stack': {
    createStackNavigator: () => ({
      Navigator: ({ children }: any) => {
        const { currentRoute } = useContext(NavigationContext);
        const childrenArray = React.Children.toArray(children);
        const activeScreen: any = childrenArray.find((child: any) => child.props.name === currentRoute) || childrenArray[0];
        return <div className="flex-1 flex flex-col h-full w-full overflow-hidden">{activeScreen}</div>;
      },
      Screen: ({ component: Component, children, name }: any) => {
        if (Component) return <Component />;
        if (typeof children === 'function') return children();
        return children || null;
      },
    }),
  },
  '@react-navigation/bottom-tabs': {
    createBottomTabNavigator: () => ({
      Navigator: ({ children }: any) => {
        const { currentRoute, setRoute } = useContext(NavigationContext);
        const childrenArray = React.Children.toArray(children);
        const activeScreen: any = childrenArray.find((child: any) => child.props.name === currentRoute) || childrenArray[0];
        
        return (
          <div className="flex-1 flex flex-col h-full w-full relative overflow-hidden">
            <div className="flex-1 overflow-auto">{activeScreen}</div>
            <div className="h-16 bg-[#111] border-t border-white/5 flex items-center justify-around px-4 shrink-0">
               {childrenArray.map((child: any) => {
                 const name = child.props.name;
                 const isActive = currentRoute === name;
                 return (
                   <div key={name} onClick={() => setRoute(name)} className={cn("flex flex-col items-center gap-1 cursor-pointer transition-all", isActive ? "text-primary" : "text-muted-foreground opacity-50")}>
                      {name.toLowerCase().includes('home') && <Home className="w-5 h-5" />}
                      {name.toLowerCase().includes('search') && <Search className="w-5 h-5" />}
                      {name.toLowerCase().includes('play') && <Play className="w-5 h-5" />}
                      {name.toLowerCase().includes('profile') && <User className="w-5 h-5" />}
                      {!['home', 'search', 'play', 'profile'].some(k => name.toLowerCase().includes(k)) && <Circle className="w-5 h-5" />}
                      <span className="text-[8px] font-bold uppercase">{name}</span>
                   </div>
                 );
               })}
            </div>
          </div>
        );
      },
      Screen: ({ component: Component, children }: any) => {
        if (Component) return <Component />;
        if (typeof children === 'function') return children();
        return children || null;
      },
    }),
  },
  'react-native-screens': {
    enableScreens: () => {},
    ScreenContainer: RNW.View,
    Screen: RNW.View,
  },
  'react-native-gesture-handler': {
    GestureHandlerRootView: ({ children }: any) => <div className="flex-1 flex flex-col h-full w-full">{children}</div>,
    TouchableOpacity: RNW.TouchableOpacity,
    PanGestureHandler: RNW.View,
  }
};

export function LiveRenderer({ code, files = [], selectedAtomId, onSelectAtom, onError }: LiveRendererProps) {
  const [RenderedComponent, setRenderedComponent] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle visual selection click
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (!onSelectAtom) return;
      
      let target = e.target as HTMLElement | null;
      while (target && target !== containerRef.current) {
        const atomId = target.getAttribute('data-atom-id');
        if (atomId) {
          onSelectAtom(`ATOM:${atomId}`);
          break;
        }
        target = target.parentElement;
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('click', handleGlobalClick);
      return () => container.removeEventListener('click', handleGlobalClick);
    }
  }, [onSelectAtom]);

  useEffect(() => {
    if (!code) return;
    
    const runRenderer = async () => {
      try {
        // 0. Pre-process code: 
        // Ensure code has line breaks if it's single-line to prevent Babel from commenting everything out if // is present.
        const ensureLineBreaks = (c: string) => c.includes('\n') ? c : c.replace(/;/g, ';\n');
        
        let processedCode = ensureLineBreaks(code);

        // CRITICAL FIX: Strip whitespace between JSX tags to avoid "Unexpected text node" in RNW.
        // This targets whitespace specifically between closing and opening tags.
        processedCode = processedCode.replace(/>\s+</g, '><');

        // 1. Transpile main component
        const transpiled = Babel.transform(processedCode, {
          presets: [['env', { modules: 'commonjs' }], 'react', 'typescript'],
          filename: 'App.tsx'
        }).code;

        if (!transpiled) throw new Error("Transpilation failed");

        // 2. Dependency Resolver
        const exports: any = {};
        const module = { exports };
        
        const customRequire = (moduleName: string) => {
          if (moduleName === 'react') return React;

          // Robust child normalization for View components to prevent RNW crashes.
          const normalize = (children: any) => {
            return React.Children.map(children, child => {
              if (typeof child === 'string') {
                return child.trim() === '' ? null : <RNW.Text>{child}</RNW.Text>;
              }
              if (typeof child === 'number') return <RNW.Text>{child}</RNW.Text>;
              return child;
            });
          };

          const SafeView = (props: any) => {
            const isSelected = selectedAtomId && props.dataSet?.atomId === selectedAtomId.replace('ATOM:', '');
            const highlightStyle = isSelected ? { outline: '2px solid #D54AF7', outlineOffset: '-2px' } : {};
            return <RNW.View {...props} style={[props.style, highlightStyle]}>{normalize(props.children)}</RNW.View>;
          };
          const SafeTouchableOpacity = (props: any) => {
            const isSelected = selectedAtomId && props.dataSet?.atomId === selectedAtomId.replace('ATOM:', '');
            const highlightStyle = isSelected ? { outline: '2px solid #D54AF7', outlineOffset: '-2px' } : {};
            return <RNW.TouchableOpacity {...props} style={[props.style, highlightStyle]}>{normalize(props.children)}</RNW.TouchableOpacity>;
          };
          const SafePressable = (props: any) => {
            const isSelected = selectedAtomId && props.dataSet?.atomId === selectedAtomId.replace('ATOM:', '');
            const highlightStyle = isSelected ? { outline: '2px solid #D54AF7', outlineOffset: '-2px' } : {};
            return <RNW.Pressable {...props} style={[props.style, highlightStyle]}>{normalize(props.children)}</RNW.Pressable>;
          };

          if (moduleName === 'react-native' || moduleName === 'react-native-web') {
            return { 
              ...RNW, 
              View: SafeView, 
              SafeAreaView: SafeView, 
              TouchableOpacity: SafeTouchableOpacity,
              Pressable: SafePressable,
              StatusBar: () => null 
            };
          }
          if (moduleName === 'react-native-safe-area-context') {
            return {
              SafeAreaProvider: ({ children }: any) => <div style={{ flex: 1 }}>{children}</div>,
              SafeAreaView: SafeView,
              useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
            };
          }
          if (moduleName === 'expo-status-bar') return { StatusBar: () => null };

          if (STUBS[moduleName]) return STUBS[moduleName];

          if (moduleName.startsWith('.')) {
             const fileName = moduleName.split('/').pop();
             const targetFile = files.find(f => 
               f.name === fileName || 
               f.name === `${fileName}.tsx` || 
               f.name === `${fileName}.ts` ||
               f.path.includes(moduleName.replace(/^\.\.?/, ''))
             );

             if (targetFile) {
                const isAsset = /\.(png|jpg|jpeg|svg|gif|webp)$/i.test(targetFile.name);
                if (isAsset) {
                   if (targetFile.content.startsWith('data:') || targetFile.content.startsWith('http')) return targetFile.content;
                   return `data:image/png;base64,${targetFile.content}`;
                }

                // Process sub-file code too
                let subCode = ensureLineBreaks(targetFile.content);

                const subTranspiled = Babel.transform(subCode, {
                  presets: [['env', { modules: 'commonjs' }], 'react', 'typescript'],
                  filename: targetFile.name
                }).code;
                const subExports: any = {};
                const subModule = { exports: subExports };
                const subFn = new Function('React', 'require', 'exports', 'module', subTranspiled!);
                subFn(React, customRequire, subExports, subModule);
                
                const component = subModule.exports.default || subModule.exports || subExports.default;
                if (component === undefined) {
                   console.warn(`Module ${moduleName} has no exports.`);
                }
                return component;
             }
             
             return createResilientModule(fileName || moduleName);
          }

          if (moduleName === 'lucide-react-native' || moduleName === 'lucide-react') {
             const baseIcons: any = { Search, Bell, Home, Heart, User, Play, ArrowLeft, Circle, Info: InfoIcon };
             
             // Sanitize props for SVG compatibility (especially stroke)
             const wrapIcon = (Icon: any) => (props: any) => {
               const safeProps = {
                 ...props,
                 stroke: (typeof props?.stroke === 'string' || typeof props?.stroke === 'number') 
                   ? props.stroke 
                   : undefined
               };
               return <Icon {...safeProps} />;
             };

             return new Proxy(baseIcons, { 
               get: (t, p) => {
                 if (p in t) return wrapIcon(t[p as string]);
                 if (typeof p === 'string' && /^[A-Z]/.test(p)) return wrapIcon(Circle);
                 return (t as any)[p];
               }
             });
          }
          if (moduleName === '@expo/vector-icons') {
             const icons: any = { Ionicons: Circle, MaterialIcons: Circle, FontAwesome: Circle, MaterialCommunityIcons: Circle };
             return new Proxy(icons, { 
               get: (t, p) => {
                 if (p in t) return t[p as string];
                 if (typeof p === 'string' && /^[A-Z]/.test(p)) return Circle;
                 return (t as any)[p];
               }
             });
          }
          
          if (moduleCache[moduleName]) return moduleCache[moduleName];
          
          return createResilientModule(moduleName);
        };

        // 3. Scan for missing dependencies before execution
        const imports = Array.from(processedCode.matchAll(/import\s+.*?\s+from\s+['"](.*?)['"]/g)).map(m => m[1]);
        const externalDeps = imports.filter(i => !i.startsWith('.') && !['react', 'react-native', 'react-native-web', 'lucide-react-native', 'lucide-react', '@expo/vector-icons', 'react-native-safe-area-context', 'expo-status-bar'].includes(i));
        
        // Priority check: Don't fetch if we have a stub
        const missingDeps = externalDeps.filter(d => !moduleCache[d] && !STUBS[d]);
        
        if (missingDeps.length > 0) {
          setIsLoadingModules(true);
          await Promise.all(missingDeps.map(async (dep) => {
            try {
              // Try to load from IndexedDB first
              const cachedModule = await get(`module_${dep}`);
              if (cachedModule) {
                // Since we can't store actual module objects in IDB easily (functions don't serialize),
                // we'll rely on browser import() caching for now, but mark it as "present"
                const module = await import(/* webpackIgnore: true */ `https://esm.sh/${dep}?external=react,react-native`);
                moduleCache[dep] = module;
              } else {
                const module = await import(/* webpackIgnore: true */ `https://esm.sh/${dep}?external=react,react-native`);
                moduleCache[dep] = module;
                // Store a simple flag indicating we've installed this
                await set(`module_${dep}`, true);
              }
            } catch (e) {
              console.error(`Failed to load module ${dep} from CDN`, e);
              moduleCache[dep] = createResilientModule(dep); 
            }
          }));
          setIsLoadingModules(false);
        }

        // 4. Execute main component
        const mockFetch = async () => ({
          ok: true,
          status: 200,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: async () => ({ results: [], items: [], data: [] }),
          text: async () => JSON.stringify({ results: [], items: [], data: [] }),
          blob: async () => new Blob(),
          arrayBuffer: async () => new ArrayBuffer(0),
        });

        const fn = new Function('React', 'require', 'exports', 'module', 'fetch', transpiled!);
        fn(React, customRequire, exports, module, mockFetch);

        const Component = module.exports.default || module.exports || exports.default;
        
        // Support functions (functional/class components) and objects (memo, forwardRef)
        const isValidComponent = 
          typeof Component === 'function' || 
          (typeof Component === 'object' && Component !== null && (Component as any).$$typeof);

        if (!isValidComponent) throw new Error("No default export found or export is not a valid React component.");

        setRenderedComponent(() => Component);
        setError(null);
      } catch (err: any) {
        console.error("Live Runtime Error:", err);
        setError(err.message);
        if (onError) onError(err.message);
      }
    };

    runRenderer();
  }, [code, files, selectedAtomId, onError]);

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-red-500/5 h-full overflow-auto">
        <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-4 shrink-0">
           <InfoIcon className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-xs font-black uppercase text-red-500 tracking-widest">Syntax / Transpilation Error</h3>
        <pre className="mt-4 p-4 bg-black/40 rounded-xl text-[10px] font-mono text-red-400/80 max-w-full overflow-auto text-left leading-relaxed">
          {error}
        </pre>
      </div>
    );
  }

  if (!RenderedComponent || isLoadingModules) return (
    <div className="flex-1 flex flex-col items-center justify-center bg-black gap-4">
       <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
       {isLoadingModules && <p className="text-[8px] font-black uppercase tracking-[0.2em] text-primary animate-pulse">Installing Dependencies...</p>}
    </div>
  );

  return (
    <div ref={containerRef} className="flex-1 w-full h-full overflow-hidden bg-black flex flex-col relative animate-in fade-in duration-700">
       <ErrorBoundary>
          <div className="flex-1 w-full h-full">
            <NavigationProvider>
              <RenderedComponent />
            </NavigationProvider>
          </div>
       </ErrorBoundary>
    </div>
  );
}
