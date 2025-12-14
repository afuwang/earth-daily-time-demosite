import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EarthProps } from '../types';

/**
 * Helper component to render a latitude ring using TorusGeometry.
 * This creates a solid 3D ring instead of a thin line, ensuring visibility.
 */
const LatitudeRing: React.FC<{
  radius: number;
  tube: number;
  color: string;
  yPosition: number;
}> = ({ radius, tube, color, yPosition }) => {
  return (
    <mesh position={[0, yPosition, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, tube, 32, 128]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.5} />
    </mesh>
  );
};

export const Earth: React.FC<EarthProps> = ({ dayOfYear, tilt, isRotating, visibility, selectedLocation }) => {
  const earthGroupRef = useRef<THREE.Group>(null);
  const earthMeshRef = useRef<THREE.Group>(null);
  const raysRef = useRef<THREE.Group>(null);
  
  // Physics & Visual Constants
  const R_EARTH = 6;
  const R_VISUAL_OFFSET = 6.05; // Slightly above surface to prevent z-fighting

  // Calculate Orbit Position
  const radius = 18;
  const solsticeOffset = Math.PI - (172 / 365) * 2 * Math.PI;
  const angle = (dayOfYear / 365) * 2 * Math.PI + solsticeOffset;
  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);

  // --- Geometry Calculations for Rings ---
  
  // 1. Equator
  const rEquator = R_VISUAL_OFFSET;
  
  // 2. Arctic Circle (66.5 deg)
  const latArcticRad = 66.5 * (Math.PI / 180);
  const rArctic = R_VISUAL_OFFSET * Math.cos(latArcticRad);
  const yArctic = R_VISUAL_OFFSET * Math.sin(latArcticRad);

  // 3. Tropic of Cancer (Taiwan - 23.5 deg)
  const latTropicRad = 23.5 * (Math.PI / 180);
  const rTropic = R_VISUAL_OFFSET * Math.cos(latTropicRad);
  const yTropic = R_VISUAL_OFFSET * Math.sin(latTropicRad);

  // 4. Selected Location Ring
  const selLatRad = selectedLocation.lat * (Math.PI / 180);
  const rSelected = R_VISUAL_OFFSET * Math.cos(selLatRad);
  const ySelected = R_VISUAL_OFFSET * Math.sin(selLatRad);
  
  // Unified Style for Selected Location (Yellow)
  // Using a bright yellow to distinguish user selection from static reference lines
  const zoneStyle = { 
    main: '#facc15', // Yellow-400
    labelBg: 'bg-yellow-500', 
    labelBorder: 'border-yellow-300' 
  };

  useFrame((state, delta) => {
    // Rotate Earth on its own axis
    if (earthMeshRef.current && isRotating) {
      earthMeshRef.current.rotation.y += delta * 0.5;
    }

    // Keep sunlight rays facing origin (Sun)
    if (raysRef.current) {
      raysRef.current.lookAt(0, 0, 0); 
    }
  });

  return (
    <group position={[x, 0, z]}>
      {/* Sunlight Visualizer */}
      <group ref={raysRef}>
         <SunlightStream yOffset={0} count={12} />     
         <SunlightStream yOffset={3.5} count={12} />   
         <SunlightStream yOffset={-3.5} count={12} />  

         <Html position={[0, 4.5, 12]} center transform sprite zIndexRange={[100, 0]}>
            <div className="text-yellow-300 font-bold text-xs bg-black/80 px-2 py-1 rounded border border-yellow-500/50 backdrop-blur-sm whitespace-nowrap select-none">
              太陽光子
            </div>
         </Html>
      </group>

      {/* Earth Label */}
      <Html position={[0, -9, 0]} center zIndexRange={[100, 0]}>
        <div className="bg-blue-900/90 text-white px-4 py-1 rounded-full text-lg font-bold border-2 border-blue-500 shadow-lg whitespace-nowrap select-none">
          地球
        </div>
      </Html>

      {/* Tilted System */}
      <group ref={earthGroupRef} rotation={[0, 0, tilt]}>
        
        {/* AXIS: Solid Cylinder */}
        {visibility.axis && (
          <mesh position={[0, 0, 0]}>
             <cylinderGeometry args={[0.15, 0.15, 18, 16]} />
             <meshStandardMaterial color="#e2e8f0" emissive="#cbd5e1" emissiveIntensity={0.2} />
             <Html position={[0, 9.5, 0]} center zIndexRange={[100, 0]}>
               <div className="text-slate-900 text-xs font-bold bg-slate-200 px-2 py-1 rounded shadow-lg select-none whitespace-nowrap">地軸</div>
             </Html>
          </mesh>
        )}
        
        <group ref={earthMeshRef}>
          {/* Earth Sphere */}
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[R_EARTH, 64, 64]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.8} metalness={0.1} />
          </mesh>

          {/* Atmosphere Wireframe */}
          <mesh scale={[1.01, 1.01, 1.01]}>
             <sphereGeometry args={[R_EARTH, 16, 16]} />
             <meshStandardMaterial color="#60a5fa" wireframe={true} transparent opacity={0.15} />
          </mesh>
          
          {/* Pole Cap (Visual Indicator of North) */}
          <mesh position={[0, R_EARTH, 0]}>
             <cylinderGeometry args={[1, 1, 0.1, 32]} />
             <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* === RINGS (Solid Geometry) === */}
          
          {/* EQUATOR: Red Ring */}
          {visibility.equator && (
             <LatitudeRing radius={rEquator} tube={0.08} color="#ef4444" yPosition={0} />
          )}

          {/* ARCTIC CIRCLE: Cyan Ring */}
          {visibility.arcticCircle && (
             <LatitudeRing radius={rArctic} tube={0.1} color="#22d3ee" yPosition={yArctic} />
          )}

          {/* === MARKERS === */}

          {/* TAIWAN (23.5N) */}
          {visibility.taiwan && (
            <group>
                <LatitudeRing radius={rTropic} tube={0.04} color="#4ade80" yPosition={yTropic} />
                <group rotation={[0, 2.5, 0]}> 
                    <group position={[R_EARTH * Math.cos(latTropicRad), yTropic, 0]} rotation={[0, 0, -latTropicRad]}>
                        <mesh position={[0.8, 0, 0]} rotation={[0,0,Math.PI/2]}>
                            <cylinderGeometry args={[0.12, 0.12, 1.8, 8]} />
                            <meshStandardMaterial color="#ffffff" />
                        </mesh>
                        <mesh position={[1.8, 0, 0]}>
                            <sphereGeometry args={[0.6, 16, 16]} />
                            <meshStandardMaterial color="#22c55e" emissive="#15803d" emissiveIntensity={0.5} />
                        </mesh>
                        <Html distanceFactor={25} position={[3.0, 0, 0]} zIndexRange={[100, 0]}>
                            <div className="text-white text-sm font-bold bg-green-600 px-2 py-1 rounded shadow-md whitespace-nowrap border border-white/20 select-none">
                                台灣 (23.5°N)
                            </div>
                        </Html>
                    </group>
                </group>
            </group>
          )}

          {/* SELECTED LOCATION (Dynamic) */}
          <group>
             {/* Dynamic Ring - Yellow */}
             <LatitudeRing radius={rSelected} tube={0.05} color={zoneStyle.main} yPosition={ySelected} />
             
             {/* Dynamic Pin */}
             <group rotation={[0, (selectedLocation.lon * Math.PI / 180) + Math.PI / 2, 0]}> 
                <group position={[R_EARTH * Math.cos(selLatRad), ySelected, 0]} rotation={[0, 0, -selLatRad]}>
                     
                     {/* Stick */}
                     <mesh position={[0.8, 0, 0]} rotation={[0,0,Math.PI/2]}>
                        <cylinderGeometry args={[0.08, 0.08, 1.8, 8]} />
                        <meshStandardMaterial color="#ffffff" />
                     </mesh>
                     
                     {/* Head */}
                     <mesh position={[1.8, 0, 0]}>
                        <sphereGeometry args={[0.6, 16, 16]} />
                        <meshStandardMaterial color={zoneStyle.main} emissive={zoneStyle.main} emissiveIntensity={0.6} />
                     </mesh>
                     
                     {/* Label */}
                     <Html distanceFactor={25} position={[3.0, 0, 0]} zIndexRange={[100, 0]}>
                        <div className="flex flex-col items-start">
                             <div className={`text-white text-sm font-black ${zoneStyle.labelBg} px-2 py-1 rounded shadow-lg whitespace-nowrap border ${zoneStyle.labelBorder} select-none`}>
                                {selectedLocation.name.split(' ')[0]}
                            </div>
                        </div>
                    </Html>
                </group>
             </group>
          </group>

        </group>
      </group>
    </group>
  );
};

// --- Helper Components ---

const SunlightStream: React.FC<{ yOffset: number; count: number }> = ({ yOffset, count }) => {
  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      z: 6.5 + Math.random() * 15, 
      speed: 0.1 + Math.random() * 0.15,
      scale: 0.8 + Math.random() * 0.4
    }));
  }, [count]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      const p = particles[i];
      p.z -= p.speed * (delta * 60);
      if (p.z < 6.2) {
        p.z = 22;
      }
      child.position.z = p.z;
    });
  });

  return (
    <group ref={groupRef} position={[0, yOffset, 0]}>
      {particles.map((p, i) => (
        <mesh key={i} position={[0, 0, p.z]} scale={[p.scale, p.scale, p.scale]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      ))}
    </group>
  );
};