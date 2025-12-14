import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Html } from '@react-three/drei';

export const Sun: React.FC = () => {
  const meshRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group>
      {/* Strong point light for sharp shadows and clear day side */}
      <pointLight intensity={1000} distance={200} decay={2} color="#fff7ed" castShadow />
      
      {/* Visual representation of the sun */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      
      {/* Glow halo */}
      <mesh scale={[1.2, 1.2, 1.2]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.3} />
      </mesh>
      
      {/* Large outer glow for presence */}
      <mesh scale={[2, 2, 2]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.1} />
      </mesh>

      {/* Name Tag */}
      <Html position={[0, -5, 0]} center zIndexRange={[100, 0]}>
        <div className="bg-black/60 text-yellow-300 px-4 py-2 rounded-xl text-lg font-black border-2 border-yellow-500 shadow-[0_0_15px_rgba(250,204,21,0.5)] whitespace-nowrap backdrop-blur-sm select-none">
          太 陽
        </div>
      </Html>
    </group>
  );
};