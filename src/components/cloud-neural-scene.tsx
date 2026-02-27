
"use client";

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { MotionValue } from 'framer-motion';

function NeuralGraph({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);

  // Generate random nodes (neurons)
  const nodes = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 60; i++) {
      temp.push(new THREE.Vector3(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      ));
    }
    return temp;
  }, []);

  // Generate lines (synapses) connecting nearby nodes
  const { lineGeometry, pointsArray } = useMemo(() => {
    const points = [];
    const indices = [];
    const pArr = new Float32Array(nodes.length * 3);
    
    nodes.forEach((node, i) => {
      pArr[i * 3] = node.x;
      pArr[i * 3 + 1] = node.y;
      pArr[i * 3 + 2] = node.z;

      // Connect to 3 nearest neighbors
      const neighbors = [...nodes]
        .map((n, idx) => ({ idx, dist: node.distanceTo(n) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(1, 4);

      neighbors.forEach(n => {
        points.push(node.x, node.y, node.z);
        points.push(nodes[n.idx].x, nodes[n.idx].y, nodes[n.idx].z);
      });
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return { lineGeometry: geo, pointsArray: pArr };
  }, [nodes]);

  useFrame((state) => {
    const progress = scrollProgress.get();
    if (groupRef.current) {
      groupRef.current.rotation.y = progress * Math.PI * 0.5;
      groupRef.current.rotation.x = progress * 0.2;
    }
    
    if (lineRef.current) {
      // Animate line opacity based on scroll
      const material = lineRef.current.material as THREE.LineBasicMaterial;
      material.opacity = Math.min(progress * 1.5, 0.4);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Neural Nodes */}
      <Points positions={pointsArray} stride={3}>
        <PointMaterial 
          transparent 
          color="#10b981" 
          size={0.15} 
          sizeAttenuation={true} 
          depthWrite={false} 
          emissive="#10b981" 
          emissiveIntensity={2}
        />
      </Points>

      {/* Synaptic Links */}
      <lineSegments ref={lineRef} geometry={lineGeometry}>
        <lineBasicMaterial 
          color="#10b981" 
          transparent 
          opacity={0} 
          linewidth={1} 
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Floating Data Packets (Points that move along paths) */}
      {[...Array(5)].map((_, i) => (
        <Float key={i} speed={2 + i} rotationIntensity={0} floatIntensity={2}>
           <mesh position={[Math.random() * 5, Math.random() * 5, Math.random() * 5]}>
             <sphereGeometry args={[0.05, 8, 8]} />
             <meshStandardMaterial color="#ffffff" emissive="#10b981" emissiveIntensity={10} />
           </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function CloudNeuralScene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 12]} fov={50} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#10b981" />
        <NeuralGraph scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}
