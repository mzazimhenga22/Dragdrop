
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, MeshDistortMaterial, Sphere, useScroll } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue, useTransform } from 'framer-motion';

function ForgeCore({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Transform scroll progress to rotation and scale
  useFrame((state) => {
    const progress = scrollProgress.get();
    if (meshRef.current) {
      meshRef.current.rotation.y = progress * Math.PI * 4;
      meshRef.current.rotation.x = progress * Math.PI * 2;
      const scale = 1 + progress * 0.5;
      meshRef.current.scale.set(scale, scale, scale);
    }
    
    // Camera movement
    state.camera.position.z = 5 - progress * 3;
    state.camera.position.y = progress * 2;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color="#D54AF7"
          attach="material"
          distort={0.4}
          speed={4}
          roughness={0.1}
          metalness={0.8}
          emissive="#5538E0"
          emissiveIntensity={0.5}
        />
      </Sphere>
    </Float>
  );
}

function DataNodes({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const nodes = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
      ] as [number, number, number],
      speed: Math.random() * 0.01,
      offset: Math.random() * 10,
    }));
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const progress = scrollProgress.get();
    if (groupRef.current) {
      groupRef.current.rotation.y = progress * 2;
      groupRef.current.position.z = progress * 10;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <mesh key={i} position={node.position}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial color="#D54AF7" emissive="#D54AF7" emissiveIntensity={2} />
        </mesh>
      ))}
    </group>
  );
}

export default function Forge3DScene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#D54AF7" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#5538E0" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <ForgeCore scrollProgress={scrollProgress} />
        <DataNodes scrollProgress={scrollProgress} />
        
        <fog attach="fog" args={['#020202', 5, 15]} />
      </Canvas>
    </div>
  );
}
