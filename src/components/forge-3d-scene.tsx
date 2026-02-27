
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Stars, MeshDistortMaterial, Sphere, Box as DreiBox, Octahedron } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';

function AIStar({ size = 1, color = "#D54AF7", rotationSpeed = 1, pulseSpeed = 1 }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01 * rotationSpeed;
      meshRef.current.rotation.z += 0.005 * rotationSpeed;
      
      // Pulse effect
      const s = 1 + Math.sin(state.clock.getElapsedTime() * pulseSpeed) * 0.1;
      meshRef.current.scale.set(s, s, s);
    }
  });

  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={3} 
        toneMapped={false}
      />
    </mesh>
  );
}

function ForgeCore({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const progress = scrollProgress.get();
    
    if (groupRef.current) {
      // Rotate core based on scroll
      groupRef.current.rotation.y = progress * Math.PI * 4;
      groupRef.current.rotation.z = progress * Math.PI * 2;
      
      const scale = 1 + progress * 0.5;
      groupRef.current.scale.set(scale, scale, scale);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = state.clock.getElapsedTime() * 0.5;
      ring1Ref.current.rotation.y = state.clock.getElapsedTime() * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = state.clock.getElapsedTime() * 0.3;
      ring2Ref.current.rotation.x = state.clock.getElapsedTime() * 0.4;
    }
    
    // CAMERAPATHING
    const targetZ = 5 - progress * 35;
    const targetX = Math.sin(progress * Math.PI * 1.5) * 4;
    const targetY = Math.cos(progress * Math.PI * 0.8) * 2;
    
    const targetPos = new THREE.Vector3(targetX, targetY, targetZ);
    state.camera.position.lerp(targetPos, 0.1);
    
    const bank = -Math.sin(progress * Math.PI * 1.5) * 0.2;
    state.camera.rotation.z = THREE.MathUtils.lerp(state.camera.rotation.z, bank, 0.05);
    
    state.camera.lookAt(0, 0, targetZ - 10);
  });

  return (
    <group>
      {/* Central Sparkle Core */}
      <Float speed={3} rotationIntensity={1} floatIntensity={1}>
        <group ref={groupRef}>
          {/* Main Star */}
          <AIStar size={1.2} color="#D54AF7" rotationSpeed={1.5} pulseSpeed={2} />
          
          {/* Floating Sparkle Particles */}
          {[...Array(12)].map((_, i) => (
            <group key={i} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
              <mesh position={[Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1]}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshStandardMaterial 
                  color="#ffffff" 
                  emissive="#D54AF7" 
                  emissiveIntensity={5} 
                />
              </mesh>
            </group>
          ))}
          
          {/* Internal Glow */}
          <pointLight intensity={5} distance={5} color="#D54AF7" />
        </group>
      </Float>

      {/* Orbital Rings - Unchanged as requested */}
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
