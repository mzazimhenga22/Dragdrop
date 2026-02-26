
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, MeshDistortMaterial, Sphere, Box as DreiBox } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';

function ForgeCore({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const progress = scrollProgress.get();
    if (meshRef.current) {
      // Rotate and morph based on scroll
      meshRef.current.rotation.y = progress * Math.PI * 6;
      meshRef.current.rotation.x = progress * Math.PI * 3;
      const scale = 1 + progress * 0.8;
      meshRef.current.scale.set(scale, scale, scale);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = state.clock.getElapsedTime() * 0.5;
      ring1Ref.current.rotation.y = state.clock.getElapsedTime() * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = state.clock.getElapsedTime() * 0.3;
      ring2Ref.current.rotation.x = state.clock.getElapsedTime() * 0.4;
    }
    
    // ADVANCED CAMERA PATHING
    // Cinematic "fly-through" path with banking
    const targetZ = 5 - progress * 35; // Deeper zoom
    const targetX = Math.sin(progress * Math.PI * 1.5) * 4; // Wider oscillation
    const targetY = Math.cos(progress * Math.PI * 0.8) * 2; // More vertical range
    
    const targetPos = new THREE.Vector3(targetX, targetY, targetZ);
    state.camera.position.lerp(targetPos, 0.1);
    
    // Banking effect: roll the camera based on horizontal movement speed
    const bank = -Math.sin(progress * Math.PI * 1.5) * 0.2;
    state.camera.rotation.z = THREE.MathUtils.lerp(state.camera.rotation.z, bank, 0.05);
    
    state.camera.lookAt(0, 0, targetZ - 10); // Look further ahead
  });

  return (
    <group>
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

      {/* Orbital Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.02, 16, 100]} />
        <meshStandardMaterial color="#D54AF7" emissive="#D54AF7" emissiveIntensity={2} transparent opacity={0.5} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0, Math.PI / 4, 0]}>
        <torusGeometry args={[3, 0.015, 16, 100]} />
        <meshStandardMaterial color="#5538E0" emissive="#5538E0" emissiveIntensity={2} transparent opacity={0.3} />
      </mesh>
    </group>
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
