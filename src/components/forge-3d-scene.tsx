
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Stars, Box as DreiBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';
import { SiriUI } from '@/components/landing/siri-ui';

function OrbitalRings() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      // Gentle, complex rotation
      groupRef.current.rotation.z += 0.001;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
      groupRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.3) * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Inner Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.2, 0.015, 16, 100]} />
        <meshStandardMaterial 
          color="#D54AF7" 
          emissive="#D54AF7" 
          emissiveIntensity={3} 
          transparent 
          opacity={0.4} 
        />
      </mesh>
      
      {/* Middle Ring */}
      <mesh rotation={[Math.PI / 2.5, 0.5, 0]}>
        <torusGeometry args={[3.8, 0.01, 16, 100]} />
        <meshStandardMaterial 
          color="#5538E0" 
          emissive="#5538E0" 
          emissiveIntensity={2} 
          transparent 
          opacity={0.3} 
        />
      </mesh>
      
      {/* Outer Ring */}
      <mesh rotation={[Math.PI / 3, -0.5, 0.2]}>
        <torusGeometry args={[4.5, 0.008, 16, 100]} />
        <meshStandardMaterial 
          color="#D54AF7" 
          emissive="#D54AF7" 
          emissiveIntensity={1.5} 
          transparent 
          opacity={0.2} 
        />
      </mesh>

      {/* Siri UI Core - Projected into 3D Space */}
      <Html center position={[0, 0, 0]} className="pointer-events-none">
        <div className="scale-[0.6] md:scale-[0.8] opacity-80">
          <SiriUI />
        </div>
      </Html>
    </group>
  );
}

function DataNodes({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const nodes = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
        -Math.random() * 50,
      ] as [number, number, number],
      size: Math.random() * 0.08 + 0.02,
      opacity: Math.random() * 0.5 + 0.2,
    }));
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const progress = scrollProgress.get();
    if (groupRef.current) {
      groupRef.current.rotation.z = progress * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <DreiBox key={i} position={node.position} args={[node.size, node.size, node.size]}>
          <meshStandardMaterial 
            color="#D54AF7" 
            emissive="#D54AF7" 
            emissiveIntensity={1.5} 
            transparent 
            opacity={node.opacity}
          />
        </DreiBox>
      ))}
      
      <gridHelper 
        args={[100, 50, '#5538E0', '#201B22']} 
        rotation={[Math.PI / 2, 0, 0]} 
        position={[0, 0, -25]}
        visible={true}
      />
    </group>
  );
}

export default function Forge3DScene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={75} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#D54AF7" />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color="#5538E0" />
        <spotLight position={[0, 5, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" castShadow />
        
        <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={1.5} />
        
        <OrbitalRings />
        <DataNodes scrollProgress={scrollProgress} />
        
        <fog attach="fog" args={['#020202', 2, 35]} />
      </Canvas>
    </div>
  );
}
