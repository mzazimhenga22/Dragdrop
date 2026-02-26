
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, MeshDistortMaterial, Sphere, Box as DreiBox } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';

function ForgeCore({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const progress = scrollProgress.get();
    if (meshRef.current) {
      // Rotate and morph based on scroll
      meshRef.current.rotation.y = progress * Math.PI * 6;
      meshRef.current.rotation.x = progress * Math.PI * 3;
      const scale = 1 + progress * 0.8;
      meshRef.current.scale.set(scale, scale, scale);
    }
    
    // ADVANCED CAMERA PATHING
    // Cinematic "fly-through" path
    const targetZ = 5 - progress * 25; // Zooming deep into the scene
    const targetX = Math.sin(progress * Math.PI * 2) * 2; // Oscillating side to side
    const targetY = Math.cos(progress * Math.PI) * 1.5; // Slight vertical wave
    
    state.camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.1);
    state.camera.lookAt(0, 0, targetZ - 5); // Looking ahead into the path
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1.2, 128, 128]}>
        <MeshDistortMaterial
          color="#D54AF7"
          attach="material"
          distort={0.4}
          speed={3}
          roughness={0.05}
          metalness={0.9}
          emissive="#5538E0"
          emissiveIntensity={0.6}
        />
      </Sphere>
    </Float>
  );
}

function DataNodes({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  // Create a field of "flying" nodes to fly through
  const nodes = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
        -Math.random() * 50, // Scattered along the depth
      ] as [number, number, number],
      size: Math.random() * 0.08 + 0.02,
      opacity: Math.random() * 0.5 + 0.2,
    }));
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const progress = scrollProgress.get();
    if (groupRef.current) {
      // Slight parallax rotation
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
      
      {/* Visual background Grid for perspective */}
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
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#D54AF7" />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color="#5538E0" />
        <spotLight position={[0, 5, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" castShadow />
        
        <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={1.5} />
        
        <ForgeCore scrollProgress={scrollProgress} />
        <DataNodes scrollProgress={scrollProgress} />
        
        <fog attach="fog" args={['#020202', 2, 35]} />
      </Canvas>
    </div>
  );
}
