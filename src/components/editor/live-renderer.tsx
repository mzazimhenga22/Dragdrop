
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
  AlertTriangle,
  ShoppingCart,
  CreditCard,
  Plus,
  Minus,
  Star,
  Settings,
  Grid,
  List,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Package,
  Tags,
  Activity,
  BarChart,
  LineChart,
  PieChart,
  Users,
  LogIn,
  ClipboardList,
  TrendingUp,
  BarChart4,
  MessageCircle,
  UserPlus,
  MessageSquare,
  Share2,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VFile } from '@/app/editor/types';

interface LiveRendererProps {
  code: string;
  files?: VFile[];
  onError?: (error: string) => void;
}

/**
 * Creates a React 19 compatible resilient stub for missing modules.
 * Explicitly blocks legacy context properties to avoid React 19 warnings.
 */
const createResilientModule = (name: string): any => {
  const Component = (props: any) => {
    return React.createElement('div', {
      style: {
        padding: '4px 8px',
        border: '1px dashed rgba(255,255,255,0.1)',
        fontSize: '9px',
        color: 'rgba(255,255,255,0.4)',
        textTransform: 'uppercase',
        borderRadius: '6px',
        margin: '2px',
        display: 'inline-flex',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.02)',
        fontFamily: 'monospace'
      }
    }, name.split('.').pop() || name);
  };

  Component.displayName = `Resilient(${name})`;

  // Proxy to handle nested property access (e.g. Ionicons.name)
  // and handle React's internal component type checks
  const proxy: any = new Proxy(Component, {
    get: (target: any, prop: string | symbol) => {
      // Standard React/JS properties
      if (prop === '$$typeof') return target[prop];
      if (prop === 'prototype') return target[prop];
      if (prop === 'displayName') return target[prop];
      if (prop === '__esModule') return true;
      if (prop === 'default') return target;
      
      // Explicitly block legacy React property lookups that trigger warnings/errors
      if (prop === 'contextTypes' || prop === 'childContextTypes' || prop === 'getDerivedStateFromProps' || prop === 'contextType') {
        return undefined;
      }

      if (typeof prop === 'symbol') return undefined;
      if (prop === 'then') return undefined; // Avoid promise-like behavior

      // For any other access, return a nested resilient module
      return createResilientModule(`${name}.${String(prop)}`);
    },
    // If called as a function (React calling the component), return the render result
    apply: (target, thisArg, argumentsList) => {
      // Return the result of calling the component function
      return target(argumentsList[0] || {});
    }
  });

  return proxy;
};

const NavigationContext = createContext<{ 
  currentRoute: string; 
  push: (name: string) => void; 
  pop: () => void; 
  setRoute: (name: string) => void; 
}>({
  currentRoute: 'Home', 
  push: () => {}, 
  pop: () => {}, 
  setRoute: () => {}
});

const NavigationProvider = ({ children }: { children: React.ReactNode }) => {
  const [stack, setStack] = useState(['Home']);
  const currentRoute = stack[stack.length - 1];
  const push = (name: string) => setStack(prev => [...prev, name]);
  const pop = () => setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const setRoute = (name: string) => setStack([name]);
  
  return (
    <NavigationContext.Provider value={{ currentRoute, push, pop, setRoute }}>
      {children}
    </NavigationContext.Provider>
  );
};

const DEFAULT_THEME = {
  dark: false,
  colors: {
    primary: '#D54AF7',
    background: '#ffffff',
    card: '#f8f8f8',
    text: '#000000',
    border: '#dddddd',
    notification: '#ff3b30',
  },
};

const STUBS: Record<string, any> = {
  '@react-navigation/native': {
    NavigationContainer: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</div>,
    ThemeProvider: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</div>,
    useTheme: () => DEFAULT_THEME,
    useNavigation: () => {
      const { push, pop, setRoute } = useContext(NavigationContext);
      return { 
        navigate: push, 
        goBack: pop, 
        reset: (o: any) => setRoute(o.routes?.[0]?.name || 'Home'),
        dispatch: () => {},
        setOptions: () => {},
        addListener: () => () => {},
      };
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
        // Safely access props.name with optional chaining to prevent "Cannot read properties of undefined (reading 'name')"
        const activeScreen: any = childrenArray.find((child: any) => child?.props?.name === currentRoute) || childrenArray[0];
        return <div className="flex-1 flex flex-col h-full w-full">{activeScreen}</div>;
      },
      Screen: ({ component: Component, children, name }: any) => {
        const { push, pop, setRoute } = useContext(NavigationContext);
        const navigation = {
          navigate: push,
          goBack: pop,
          reset: (o: any) => setRoute(o.routes?.[0]?.name || 'Home'),
          dispatch: () => {},
          setOptions: () => {},
          addListener: () => () => {},
          removeListener: () => {},
        };
        const route = { name, params: {} };

        if (Component) return <Component navigation={navigation} route={route} />;
        if (typeof children === 'function') return children({ navigation, route });
        return children || null;
      },
    }),
  },
  '@react-navigation/bottom-tabs': {
    createBottomTabNavigator: () => ({
      Navigator: ({ children }: any) => {
        const { currentRoute } = useContext(NavigationContext);
        const childrenArray = React.Children.toArray(children);
        // Safely access props.name with optional chaining to prevent "Cannot read properties of undefined (reading 'name')"
        const activeScreen: any = childrenArray.find((child: any) => child?.props?.name === currentRoute) || childrenArray[0];
        return <div className="flex-1 flex flex-col h-full w-full">{activeScreen}</div>;
      },
      Screen: ({ component: Component, children, name }: any) => {
        const { push, pop, setRoute } = useContext(NavigationContext);
        const navigation = {
          navigate: push,
          goBack: pop,
          reset: (o: any) => setRoute(o.routes?.[0]?.name || 'Home'),
          dispatch: () => {},
          setOptions: () => {},
          addListener: () => () => {},
          removeListener: () => {},
        };
        const route = { name, params: {} };

        if (Component) return <Component navigation={navigation} route={route} />;
        if (typeof children === 'function') return children({ navigation, route });
        return children || null;
      },
    }),
  },
  '@expo/vector-icons': new Proxy({}, {
    get: (t, p) => {
      if (p === '$$typeof') return undefined;
      return createResilientModule(`@expo/vector-icons.${String(p)}`);
    }
  })
};

export function LiveRenderer({ code, files = [], onError }: LiveRendererProps) {
  const [RenderedComponent, setRenderedComponent] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [externalModules, setExternalModules] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const extractDeps = (source: string) => {
    const importRegex = /import\s+.*?\s+from\s+['"](.*?)['"]/g;
    const requireRegex = /require\(['"](.*?)['"]\)/g;
    const deps = new Set<string>();
    let match;
    while ((match = importRegex.exec(source)) !== null) if (!match[1].startsWith('.')) deps.add(match[1]);
    while ((match = requireRegex.exec(source)) !== null) if (!match[1].startsWith('.')) deps.add(match[1]);
    return Array.from(deps);
  };

  useEffect(() => {
    if (!code) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runRenderer();
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [code, files]);

  const runRenderer = async () => {
    setIsLoading(true);
    try {
      const deps = extractDeps(code);
      const newModules: Record<string, any> = { ...externalModules };
      
      await Promise.all(deps.map(async (dep) => {
        const BUILT_INS = [
          'react', 'react-native', 'react-native-web', 'react-native-safe-area-context', 
          'expo-status-bar', '@react-navigation/native', '@react-navigation/stack', 
          '@react-navigation/bottom-tabs', 'lucide-react-native', '@expo/vector-icons'
        ];
        if (BUILT_INS.includes(dep)) return;
        
        if (!newModules[dep]) {
          try {
            const mod = await import(`https://esm.sh/${dep}?external=react,react-native-web`);
            newModules[dep] = mod;
          } catch (e) {
            newModules[dep] = createResilientModule(dep);
          }
        }
      }));
      setExternalModules(newModules);

      const customRequire = (moduleName: string): any => {
        if (moduleName === 'react') return React;
        if (moduleName === 'react-native' || moduleName === 'react-native-web') return { ...RNW, StatusBar: () => null };
        if (moduleName === 'react-native-safe-area-context') return {
          SafeAreaProvider: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</div>,
          SafeAreaView: ({ children, style }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column', ...style }}>{children}</div>,
          useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
        };
        if (moduleName === 'expo-status-bar') return { StatusBar: () => null };
        if (STUBS[moduleName]) return STUBS[moduleName];

        if (moduleName.startsWith('.')) {
           const normalizedPath = moduleName.replace(/^\.\//, '');
           const targetFile = files.find(f => 
             f.path === normalizedPath || 
             f.path === `${normalizedPath}.tsx` || 
             f.path === `src/${normalizedPath}.tsx` ||
             f.name === normalizedPath.split('/').pop() ||
             f.name === `${normalizedPath.split('/').pop()}.tsx`
           );

           if (targetFile) {
              const transpiled = Babel.transform(targetFile.content, {
                presets: [['env', { modules: 'commonjs' }], 'react', 'typescript'],
                filename: targetFile.name
              }).code;
              const subExports: any = {};
              const subModule = { exports: subExports };
              const subFn = new Function('React', 'require', 'exports', 'module', transpiled!);
              subFn(React, customRequire, subExports, subModule);
              return subModule.exports.default || subModule.exports || subExports.default;
           }
           return createResilientModule(moduleName);
        }

        if (moduleName === 'lucide-react-native' || moduleName === 'lucide-react') {
           const baseIcons: any = { 
             Search, Bell, Home, Heart, User, Play, ArrowLeft, Circle, 
             Info: InfoIcon, ShoppingCart, CreditCard, Plus, Minus, Star,
             Settings, Grid, List, ChevronRight, ChevronLeft, ArrowRight,
             Package, Tags, Activity, BarChart, LineChart, PieChart, Users, LogIn,
             ClipboardList, TrendingUp, BarChart4, MessageCircle, UserPlus, 
             MessageSquare, Share2, MoreHorizontal
           };
           return new Proxy(baseIcons, { 
             get: (t, p) => (p in t ? t[p as string] : Circle) 
           });
        }

        if (newModules[moduleName]) return newModules[moduleName];
        return createResilientModule(moduleName);
      };

      const transpiled = Babel.transform(code, {
        presets: [['env', { modules: 'commonjs' }], 'react', 'typescript'],
        filename: 'App.tsx'
      }).code;

      const exports: any = {};
      const module = { exports };
      const fn = new Function('React', 'require', 'exports', 'module', transpiled!);
      fn(React, customRequire, exports, module);

      let Component = module.exports.default || exports.default;
      if (!Component || (typeof Component !== 'function' && typeof Component !== 'string')) {
         const namedExports = Object.values(module.exports);
         Component = namedExports.find(v => typeof v === 'function' || typeof v === 'string');
      }

      if (!Component) {
        throw new Error('No renderable component found.');
      }

      setRenderedComponent(() => Component);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      if (onError) onError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (error) return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-red-500/5 h-full">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h3 className="text-xs font-black uppercase text-red-500 tracking-widest">Runtime Error</h3>
      <p className="mt-2 text-[10px] text-red-400 font-medium max-w-xs">Forge was unable to render this module.</p>
      <pre className="mt-6 p-4 bg-black/60 rounded-xl text-[10px] font-mono text-red-400 text-left overflow-auto max-w-full border border-red-500/20 shadow-2xl">
        {error}
      </pre>
    </div>
  );

  if (isLoading) return (
    <div className="flex-1 bg-black flex flex-col items-center justify-center gap-4">
       <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
       <div className="flex flex-col items-center gap-1">
          <p className="text-[10px] font-black uppercase text-primary tracking-widest">Resolving Cloud Modules</p>
          <p className="text-[8px] font-mono text-muted-foreground/40">Fetching from esm.sh...</p>
       </div>
    </div>
  );

  if (!RenderedComponent) return null;

  return (
    <div className="flex-1 w-full h-full overflow-hidden bg-black flex flex-col relative">
      <NavigationProvider>
        <RenderedComponent />
      </NavigationProvider>
    </div>
  );
}
