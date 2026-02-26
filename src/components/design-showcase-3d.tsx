"use client";

import { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, PresentationControls, ContactShadows } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Code2, Box } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as THREE from 'three';

const designs = [
  {
    id: 1,
    name: "Holographic Nexus",
    description: "A continuous loop representing infinite data flows. Ideal for loading states or background ambiance in high-tech interfaces.",
    geometry: <torusKnotGeometry args={[1.2, 0.3, 256, 32]} />,
    material: <meshPhysicalMaterial color="#D54AF7" metalness={0.8} roughness={0.1} clearcoat={1} clearcoatRoughness={0.1} emissive="#5538E0" emissiveIntensity={0.2} />
  },
  {
    id: 2,
    name: "Neural Core",
    description: "Geodesic structure. Perfect for representing AI models, network nodes, or central processing units in data visualization dashboards.",
    geometry: <icosahedronGeometry args={[1.5, 0]} />,
    material: <meshStandardMaterial color="#5538E0" wireframe metalness={0.5} roughness={0.2} emissive="#D54AF7" emissiveIntensity={0.8} />
  },
  {
    id: 3,
    name: "Quantum Prism",
    description: "Sharp, angular data representation. Best suited for high-tech, cyber-security, and cryptographic application heroic headers.",
    geometry: <octahedronGeometry args={[1.5, 0]} />,
    material: <meshPhysicalMaterial color="#00f0ff" transmission={0.9} opacity={1} transparent metalness={0.1} roughness={0} ior={1.5} thickness={0.5} />
  }
];

function ShowcaseModel({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.3;
      meshRef.current.rotation.x += delta * 0.1;
    }
  });

  const design = designs[index];

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef}>
        {design.geometry}
        {design.material}
      </mesh>
    </Float>
  );
}

export default function DesignShowcase3D() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextDesign = () => setCurrentIndex((prev) => (prev + 1) % designs.length);
  const prevDesign = () => setCurrentIndex((prev) => (prev - 1 + designs.length) % designs.length);

  return (
    <div className="relative w-full max-w-6xl mx-auto h-[600px] bg-[#050505] border border-white/10 rounded-[3rem] overflow-hidden flex flex-col md:flex-row shadow-2xl">
      {/* 3D Canvas Area */}
      <div className="relative flex-1 h-[300px] md:h-full cursor-grab active:cursor-grabbing">
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#D54AF7" />
          
          <PresentationControls
            global
            rotation={[0, 0, 0]}
            polar={[-Math.PI / 3, Math.PI / 3]}
            azimuth={[-Math.PI / 2, Math.PI / 2]}
            config={{ mass: 2, tension: 500 }}
            snap={{ mass: 4, tension: 1500 }}
          >
             <ShowcaseModel index={currentIndex} />
          </PresentationControls>

          <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={10} blur={2} far={4} color="#D54AF7" />
          <Environment preset="city" />
        </Canvas>
        
        {/* Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
          <Button size="icon" variant="outline" className="rounded-full bg-black/50 backdrop-blur-md border-white/20 hover:bg-white/10 text-white" onClick={prevDesign}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex gap-2">
            {designs.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-primary w-6' : 'bg-white/30 w-2'}`} />
            ))}
          </div>
          <Button size="icon" variant="outline" className="rounded-full bg-black/50 backdrop-blur-md border-white/20 hover:bg-white/10 text-white" onClick={nextDesign}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="absolute top-6 left-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-muted-foreground text-xs font-bold uppercase tracking-widest pointer-events-none">
          <Box className="w-4 h-4" /> Interactive 3D
        </div>
      </div>

      {/* Info Area */}
      <div className="w-full md:w-[400px] bg-black/40 border-t md:border-t-0 md:border-l border-white/5 p-10 flex flex-col justify-center gap-8 relative z-10 backdrop-blur-xl">
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">
              Asset ID: 00{designs[currentIndex].id}
            </div>
            <h3 className="text-4xl font-black uppercase tracking-tighter text-white leading-none">
              {designs[currentIndex].name}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {designs[currentIndex].description}
            </p>
            
            <div className="pt-4 space-y-3">
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 rounded-xl transition-transform active:scale-95">
                <Download className="w-4 h-4 mr-2" /> Add to Workspace
              </Button>
              <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 font-bold h-12 rounded-xl transition-transform active:scale-95 text-white">
                <Code2 className="w-4 h-4 mr-2" /> View Source Code
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
