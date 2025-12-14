import React from 'react';
import * as THREE from 'three';

export const OrbitPath: React.FC = () => {
  return (
    <group>
      {/* 
        Orbit Path (Torus)
        Radius: 18
        Tube Radius (Thickness): 0.25 (Increased from 0.1 for visibility)
        RadialSegments: 32 (Smoother)
        TubularSegments: 128
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[18, 0.25, 32, 128]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Optional: A thinner, solid center line for precision */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[18, 0.02, 16, 128]} />
        <meshBasicMaterial color="#ffffff" opacity={0.8} transparent />
      </mesh>
    </group>
  );
};