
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

const createResilientModule = (name: string): any => {
  const target = function resilientStub() { return createResilientModule(`${name}()`); };
  const Stub: React.FC<any> = (props) => (
    <div className="p-2 border border-dashed border-white/20 text-[8px] text-white/40 uppercase">
      {name} (Stub)
    </div>
  );
  Object.assign(target, { default: Stub, __esModule: true, displayName: `Resilient(${name})`, results: [], items: [], data: [] });
  return new Proxy(target, {
    get: (t: any, p) => {
      if (p in t) return t[p];
      if (typeof p === 'string') {
        if (['prototype', '$$typeof', 'displayName', 'childContextTypes', 'contextTypes', 'defaultProps', 'propTypes', 'isReactComponent'].includes(p)) return undefined;
        if (p === 'then') return undefined;
        return createResilientModule(`${name}.${p}`);
      }
      return t[p];
    }
  });
};

const NavigationContext = createContext<{ 
  currentRoute: string; 
  push: (name: string) => void; 
  pop: () => void; 
  setRoute: (name: string) => void; 
}>({
  currentRoute: 'Home', push: () => {}, pop: () => {}, setRoute: () => {}
});

const NavigationProvider = ({ children }: { children: React.ReactNode }) => {
  const [stack, setStack] = useState(['Home']);
  const currentRoute = stack[stack.length - 1];
  const push = (name: string) => setStack(prev => [...prev, name]);
  const pop = () => setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const setRoute = (name: string) => setStack([name]);
  return <NavigationContext.Provider value={{ currentRoute, push, pop, setRoute }}>{children}</NavigationContext.Provider>;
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
        return <div className="flex-1 flex flex-col h-full w-full">{activeScreen}</div>;
      },
      Screen: ({ component: Component, children }: any) => {
        if (Component) return <Component />;
        if (typeof children === 'function') return children();
        return children || null;
      },
    }),
  }
};

export function LiveRenderer({ code, files = [], onError }: LiveRendererProps) {
  const [RenderedComponent, setRenderedComponent] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    
    const runRenderer = async () => {
      try {
        const customRequire = (moduleName: string) => {
          if (moduleName === 'react') return React;
          if (moduleName === 'react-native' || moduleName === 'react-native-web') return { ...RNW, StatusBar: () => null };
          if (moduleName === 'react-native-safe-area-context') return {
            SafeAreaProvider: ({ children }: any) => <div style={{ flex: 1 }}>{children}</div>,
            SafeAreaView: RNW.View,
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
             return new Proxy(baseIcons, { get: (t, p) => (p in t ? t[p as string] : Circle) });
          }
          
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

        // Resilient component extraction
        let Component = module.exports.default || exports.default;
        
        // If no default export, scan named exports for a function
        if (!Component || typeof Component !== 'function') {
           const namedExports = Object.values(module.exports);
           const firstFunction = namedExports.find(v => typeof v === 'function');
           if (firstFunction) {
             Component = firstFunction;
           } else if (typeof module.exports === 'function') {
             // Rare case where module.exports itself is the function
             Component = module.exports;
           }
        }

        if (typeof Component !== 'function' && typeof Component !== 'string') {
          throw new Error('No renderable component found. Ensure you have an "export default" component or at least one named component function.');
        }

        setRenderedComponent(() => Component);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        if (onError) onError(err.message);
      }
    };
    runRenderer();
  }, [code, files, onError]);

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

  if (!RenderedComponent) return (
    <div className="flex-1 bg-black flex items-center justify-center">
       <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex-1 w-full h-full overflow-hidden bg-black flex flex-col relative">
      <RenderedComponent />
    </div>
  );
}
