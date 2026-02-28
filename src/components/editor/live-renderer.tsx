
"use client";

import React, { useState, useEffect, useRef, createContext, useContext, useMemo } from 'react';
import * as Babel from '@babel/standalone';
import * as RNW from 'react-native-web';
import { 
  Search, Bell, Home, Heart, User, Play, Info as InfoIcon, ArrowLeft,
  Circle, AlertTriangle, ShoppingCart, CreditCard, Plus, Minus, Star,
  Settings, Grid, List, ChevronRight, ChevronLeft, ArrowRight, Package, 
  Tags, Activity, BarChart, LineChart, PieChart, Users, LogIn, ClipboardList, 
  TrendingUp, BarChart4, MessageCircle, UserPlus, MessageSquare, Share2, 
  MoreHorizontal, Download, Pause, Shield, Lock, Unlock, Phone, Mail, 
  Globe, Briefcase, ShoppingBag, Tag, Filter, SortAsc, History, Maximize, 
  Minimize, ExternalLink, RefreshCw, Eye, EyeOff, Send, Zap, Menu, Camera, 
  Video, Image as ImageIcon, Database, Cloud, Wifi, Battery, Clock, Calendar, 
  Check, X, HelpCircle, Trash2, Edit3, LogOut, Facebook, Github, Chrome, Twitter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VFile } from '@/app/editor/types';

interface LiveRendererProps {
  code: string;
  files?: VFile[];
  onError?: (error: string) => void;
  onElementClick?: (name: string, rect: DOMRect, text?: string) => void;
  theme: any;
}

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
        backgroundColor: 'rgba(0,0,0,0.02)',
        fontFamily: 'monospace'
      }
    }, name.split('.').pop() || name);
  };

  Component.displayName = `Resilient(${name})`;

  const proxy: any = new Proxy(Component, {
    get: (target: any, prop: string | symbol) => {
      if (prop === '$$typeof') return target[prop];
      if (prop === 'prototype') return target[prop];
      if (prop === 'displayName') return target[prop];
      if (prop === '__esModule') return true;
      if (prop === 'default') return target;
      if (prop === 'contextTypes' || prop === 'childContextTypes' || prop === 'getDerivedStateFromProps' || prop === 'contextType') return undefined;
      if (typeof prop === 'symbol') return undefined;
      if (prop === 'then') return undefined; 
      return createResilientModule(`${name}.${String(prop)}`);
    },
    apply: (target, thisArg, argumentsList) => {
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

const BASE_ICONS: Record<string, any> = { 
  Search, Bell, Home, Heart, User, Play, ArrowLeft, Circle, Info: InfoIcon, 
  ShoppingCart, CreditCard, Plus, Minus, Star, Settings, Grid, List, 
  ChevronRight, ChevronLeft, ArrowRight, Package, Tags, Activity, BarChart, 
  LineChart, PieChart, Users, LogIn, ClipboardList, TrendingUp, BarChart4, 
  MessageCircle, UserPlus, MessageSquare, Share2, MoreHorizontal, Download, 
  Pause, Shield, Lock, Unlock, Phone, Mail, Globe, Briefcase, ShoppingBag, 
  Tag, Filter, Sort: SortAsc, History, Maximize, Minimize, ExternalLink, 
  RefreshCw, Eye, EyeOff, Send, Zap, Menu, Camera, Video, Image: ImageIcon, 
  Database, Cloud, Wifi, Battery, Clock, Calendar, Check, X, Help: HelpCircle, 
  Trash: Trash2, Edit: Edit3, LogOut, Facebook, Github, Chrome, Twitter
};

export function LiveRenderer({ code, files = [], onError, onElementClick, theme }: LiveRendererProps) {
  const [RenderedComponent, setRenderedComponent] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const renderContainerRef = useRef<HTMLDivElement>(null);

  const customRequire = (moduleName: string): any => {
    if (moduleName === 'react') return React;
    if (moduleName === 'react-native' || moduleName === 'react-native-web') {
      const rn = { 
        ...RNW, 
        StatusBar: () => null,
        View: React.forwardRef((props: any, ref) => <RNW.View {...props} ref={ref} data-component="View" />),
        Text: React.forwardRef((props: any, ref) => <RNW.Text {...props} ref={ref} data-component="Text" />),
        Image: React.forwardRef((props: any, ref) => <RNW.Image {...props} ref={ref} data-component="Image" />),
        ImageBackground: React.forwardRef((props: any, ref) => <RNW.View {...props} ref={ref} data-component="ImageBackground"><RNW.Image source={props.source} style={[RNW.StyleSheet.absoluteFill, props.imageStyle]} resizeMode={props.resizeMode} />{props.children}</RNW.View>),
        ScrollView: React.forwardRef((props: any, ref) => <RNW.ScrollView {...props} ref={ref} data-component="ScrollView" />),
        TouchableOpacity: React.forwardRef((props: any, ref) => <RNW.TouchableOpacity {...props} ref={ref} data-component="TouchableOpacity" />),
        Pressable: React.forwardRef((props: any, ref) => <RNW.Pressable {...props} ref={ref} data-component="Pressable" />),
        TextInput: React.forwardRef((props: any, ref) => <RNW.TextInput {...props} ref={ref} data-component="TextInput" />),
        Switch: React.forwardRef((props: any, ref) => <RNW.Switch {...props} ref={ref} data-component="Switch" />),
        FlatList: React.forwardRef((props: any, ref) => <RNW.FlatList {...props} ref={ref} data-component="FlatList" />),
      };
      return rn;
    }
    if (moduleName === 'expo-status-bar') return { StatusBar: () => null };
    if (moduleName === 'react-native-safe-area-context') return {
      SafeAreaProvider: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>{children}</div>,
      SafeAreaView: React.forwardRef(({ children, style }: any, ref) => <div ref={ref as any} data-component="SafeAreaView" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%', ...style }}>{children}</div>),
      useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    };
    if (STUBS[moduleName]) return STUBS[moduleName];
    if (moduleName === 'lucide-react-native' || moduleName === 'lucide-react') {
       return new Proxy(BASE_ICONS, { get: (t, p) => (p in t ? t[p as string] : Circle) });
    }
    return createResilientModule(moduleName);
  };

  const STUBS: Record<string, any> = useMemo(() => ({
    '@react-navigation/native': {
      NavigationContainer: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>{children}</div>,
      ThemeProvider: ({ children }: any) => <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>{children}</div>,
      useTheme: () => ({ 
        colors: { 
          primary: theme?.primary || '#D54AF7', 
          background: theme?.background || 'transparent', 
          card: '#121212', 
          text: '#ffffff', 
          border: '#333333', 
          notification: '#ff3b30' 
        } 
      }),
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
      useRoute: () => ({ name: useContext(NavigationContext).currentRoute, params: {} }),
    },
    '@react-navigation/stack': {
      createStackNavigator: () => ({
        Navigator: ({ children }: any) => {
          const { currentRoute } = useContext(NavigationContext);
          const childrenArray = React.Children.toArray(children);
          const activeScreen: any = childrenArray.find((child: any) => (child as any)?.props?.name === currentRoute) || childrenArray[0];
          return <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>{activeScreen}</div>;
        },
        Screen: ({ component: Component, children, name }: any) => {
          const { push, pop, setRoute } = useContext(NavigationContext);
          const navigation = { navigate: push, goBack: pop, reset: (o: any) => setRoute(o.routes?.[0]?.name || 'Home') };
          const route = { name, params: {} };
          if (Component) return <Component navigation={navigation} route={route} />;
          if (typeof children === 'function') return children({ navigation, route });
          return children || null;
        },
      }),
    },
    '@expo/vector-icons': new Proxy({}, {
      get: (t, p) => p === '$$typeof' ? undefined : createResilientModule(`@expo/vector-icons.${String(p)}`)
    })
  }), [theme]);

  useEffect(() => {
    if (!code) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runRenderer(), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [code, files, STUBS]);

  const Icon = ({ name, size = 24, color = "#000" }: { name: string, size?: number, color?: string }) => {
    const LucideIcon = BASE_ICONS[name] || Circle;
    return <LucideIcon size={size} color={color} />;
  };

  const runRenderer = async () => {
    setIsLoading(true);
    try {
      const transpiled = Babel.transform(code, { presets: [['env', { modules: 'commonjs' }], 'react', 'typescript'], filename: 'App.tsx' }).code;
      const exports: any = {};
      const module = { exports };
      
      const rn = customRequire('react-native');
      const commonNames = Object.keys(rn);
      const commonValues = Object.values(rn);

      const fn = new Function('React', 'require', 'exports', 'module', 'Icon', ...commonNames, transpiled!);
      fn(React, customRequire, exports, module, Icon, ...commonValues);

      let Component = module.exports.default || exports.default;
      if (!Component) Component = Object.values(module.exports).find(v => typeof v === 'function');

      if (!Component) throw new Error('No renderable component found.');
      setRenderedComponent(() => Component);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      if (onError) onError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGlobalClick = (e: React.MouseEvent) => {
    if (!onElementClick) return;
    let target = e.target as HTMLElement;
    
    let componentName = "View";
    let current: HTMLElement | null = target;
    while (current && current !== renderContainerRef.current) {
      if (current.getAttribute('data-component')) {
        componentName = current.getAttribute('data-component')!;
        break;
      }
      current = current.parentElement;
    }

    onElementClick(componentName, target.getBoundingClientRect(), target.innerText);
  };

  if (error) return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full bg-[#080808] border border-red-500/20 rounded-3xl">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h3 className="text-xs font-black uppercase text-red-500 tracking-widest">Runtime Error</h3>
      <pre className="mt-6 p-4 bg-black/60 rounded-xl text-[10px] font-mono text-red-400 text-left overflow-auto max-w-full border border-red-500/10 shadow-2xl">{error}</pre>
    </div>
  );

  if (isLoading) return null;

  return (
    <div 
      ref={renderContainerRef}
      className="flex-1 w-full h-full overflow-hidden flex flex-col relative" 
      style={{ backgroundColor: 'transparent' }}
      onClick={handleGlobalClick}
    >
      <NavigationProvider>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%', width: '100%', backgroundColor: 'transparent' }}>
          {RenderedComponent && <RenderedComponent />}
        </div>
      </NavigationProvider>
    </div>
  );
}
