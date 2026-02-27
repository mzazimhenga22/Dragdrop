
"use client";

import { useState, useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, PresentationControls, ContactShadows, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Code2, Box, Sparkles, Cpu, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

const designs = [
  {
    id: 1,
    name: "Holographic Nexus",
    description: "A continuous loop representing infinite data flows. Engineered with high-transmission glass materials for cinematic refraction in modern UI headers.",
    icon: <Sparkles className="w-5 h-5" />,
    geometry: <torusKnotGeometry args={[1.2, 0.35, 256, 32]} />,
    material: (
      <meshPhysicalMaterial 
        color="#D54AF7" 
        metalness={0.9} 
        roughness={0.1} 
        clearcoat={1} 
        clearcoatRoughness={0.1} 
        emissive="#5538E0" 
        emissiveIntensity={0.5} 
        transmission={0.2}
        thickness={1}
      />
    )
  },
  {
    id: 2,
    name: "Neural Core",
    description: "Geodesic pulse architecture. A living wireframe structure ideal for representing AI processing states or network hierarchy in technical dashboards.",
    icon: <Cpu className="w-5 h-5" />,
    geometry: <icosahedronGeometry args={[1.5, 1]} />,
    material: (
      <meshStandardMaterial 
        color="#5538E0" 
        wireframe 
        metalness={0.8} 
        roughness={0.2} 
        emissive="#D54AF7" 
        emissiveIntensity={1.2} 
      />
    )
  },
  {
    id: 3,
    name: "Quantum Prism",
    description: "Hyper-refractive geometric atom. Utilizes real-time light scattering to create an 'impossible' glass effect for high-end boutique e-commerce experiences.",
    icon: <Layers className="w-5 h-5" />,
    geometry: <octahedronGeometry args={[1.6, 0]} />,
    material: (
      <meshPhysicalMaterial 
        color="#00f0ff" 
        transmission={0.95} 
        opacity={1} 
        transparent 
        metalness={0.1} 
        roughness={0} 
        ior={2.4} 
        thickness={2}
        attenuationColor="#5538E0"
        attenuationDistance={0.5}
      />
    )
  }
];

function ShowcaseModel({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      meshRef.current.rotation.x += delta * 0.15;
      
      // Dynamic scaling pulse for the "Neural Core"
      if (index === 1) {
        const s = 1 + Math.sin(state.clock.getElapsedTime() * 2) * 0.05;
        meshRef.current.scale.set(s, s, s);
      }
    }
  });

  const design = designs[index];

  return (
    <Float speed={2.5} rotationIntensity={0.8} floatIntensity={1.5}>
      <mesh ref={meshRef}>
        {design.geometry}
        {design.material}
      </mesh>
    </Float>
  );
}

export default function DesignShowcase3D() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const nextDesign = () => setCurrentIndex((prev) => (prev + 1) % designs.length);
  const prevDesign = () => setCurrentIndex((prev) => (prev - 1 + designs.length) % designs.length);

  if (!hasMounted) return <div className="w-full max-w-6xl mx-auto h-[700px] md:h-[650px] bg-black rounded-[4rem] animate-pulse" />;

  return (
    <div className="relative w-full max-w-6xl mx-auto h-[700px] md:h-[650px] bg-black border border-white/5 rounded-[4rem] overflow-hidden flex flex-col md:flex-row shadow-[0_50px_100px_rgba(0,0,0,0.9)]">
      
      {/* Stable Atmospheric Layer (Black base to prevent white flashes) */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* 3D Canvas Area */}
      <div 
        className="relative flex-1 h-[350px] md:h-full cursor-grab active:cursor-grabbing z-10"
        onMouseDown={() => setIsInteracting(true)}
        onMouseUp={() => setIsInteracting(false)}
      >
        <Canvas camera={{ position: [0, 0, 6], fov: 40 }} shadows gl={{ alpha: false, antialias: true }}>
          {/* Explicitly attach a solid black background to the renderer */}
          <color attach="background" args={['#020202']} />
          
          <ambientLight intensity={0.4} />
          
          {/* Stabilized Cinematic Spotlights (Reduced intensity to avoid washout) */}
          <spotLight 
            position={[10, 10, 10]} 
            angle={0.15} 
            penumbra={1} 
            intensity={1.5} 
            color="#ffffff" 
            castShadow 
          />
          <pointLight position={[-10, -5, -5]} intensity={1} color="#D54AF7" />
          <pointLight position={[5, -5, 5]} intensity={0.8} color="#5538E0" />
          
          <PresentationControls
            global
            rotation={[0, 0, 0]}
            polar={[-Math.PI / 4, Math.PI / 4]}
            azimuth={[-Math.PI / 2, Math.PI / 2]}
            snap={{ mass: 4, tension: 400 }}
            config={{ mass: 2, tension: 400 }}
          >
             <ShowcaseModel index={currentIndex} />
          </PresentationControls>

          <ContactShadows 
            position={[0, -2.5, 0]} 
            opacity={0.3} 
            scale={10} 
            blur={2.5} 
            far={4} 
            color="#000000" 
          />
          <Environment preset="night" />
        </Canvas>
        
        {/* Navigation Overlays */}
        <div className="absolute inset-x-0 bottom-10 flex items-center justify-center gap-8 z-20 pointer-events-none">
          <Button 
            size="icon" 
            variant="ghost" 
            className="rounded-2xl h-14 w-14 bg-black/40 backdrop-blur-2xl border border-white/10 hover:bg-white/10 text-white transition-all active:scale-90 pointer-events-auto" 
            onClick={prevDesign}
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          
          <div className="flex gap-3 px-6 py-3 rounded-full bg-black/60 backdrop-blur-3xl border border-white/10 pointer-events-auto">
            {designs.map((_, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-500",
                  i === currentIndex ? "bg-primary w-10" : "bg-white/20 w-2 hover:bg-white/40"
                )} 
              />
            ))}
          </div>

          <Button 
            size="icon" 
            variant="ghost" 
            className="rounded-2xl h-14 w-14 bg-black/40 backdrop-blur-2xl border border-white/10 hover:bg-white/10 text-white transition-all active:scale-90 pointer-events-auto" 
            onClick={nextDesign}
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>
        
        {/* Hint Badge */}
        <motion.div 
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-10 left-10 inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-black/40 backdrop-blur-3xl border border-white/10 text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] pointer-events-none"
        >
          <Box className="w-4 h-4 text-primary" /> Drag to Rotate
        </motion.div>
      </div>

      {/* Info Panel (Lock background to solid black/80 to prevent leaks) */}
      <div className="w-full md:w-[450px] bg-black/90 border-t md:border-t-0 md:border-l border-white/5 p-12 flex flex-col justify-center gap-10 relative z-20 backdrop-blur-[30px]">
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-[0_0_30px_rgba(213,74,247,0.3)]">
                {designs[currentIndex].icon}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Atom System</span>
                <h3 className="text-4xl font-black uppercase tracking-tighter text-white leading-none">
                  {designs[currentIndex].name}
                </h3>
              </div>
            </div>

            <p className="text-muted-foreground text-sm leading-relaxed font-medium">
              {designs[currentIndex].description}
            </p>
            
            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
                  <div className="text-[9px] font-black text-white/20 uppercase tracking-widest">Type</div>
                  <div className="text-xs font-bold text-white uppercase">React Native</div>
               </div>
               <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
                  <div className="text-[9px] font-black text-white/20 uppercase tracking-widest">ID</div>
                  <div className="text-xs font-bold text-primary uppercase">FORGE_{designs[currentIndex].id}</div>
               </div>
            </div>

            <div className="pt-6 space-y-4">
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 rounded-[1.5rem] shadow-2xl shadow-primary/20 transition-all active:scale-[0.98] group/btn text-xs uppercase tracking-widest">
                <Download className="w-4 h-4 mr-3 group-hover:translate-y-1 transition-transform" /> Drag to Workspace
              </Button>
              <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 font-black h-14 rounded-[1.5rem] text-xs uppercase tracking-widest text-white transition-all active:scale-[0.98]">
                <Code2 className="w-4 h-4 mr-3" /> Inspect Code
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
