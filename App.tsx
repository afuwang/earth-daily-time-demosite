import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Sun } from './components/Sun';
import { Earth } from './components/Earth';
import { OrbitPath } from './components/OrbitPath';
import { Controls } from './components/Controls';
import { SimulationState, Season, LocationData } from './types';

// Centralized Location Data with Longitude
const LOCATIONS: LocationData[] = [
  { name: '北極圈 (Arctic Circle)', lat: 66.5, lon: 0, region: '北寒帶' }, // Longitude arbitrary for circle
  { name: '法國-巴黎 (Paris)', lat: 48.8, lon: 2.35, region: '北溫帶' },
  { name: '美國-紐約 (New York)', lat: 40.7, lon: -74.0, region: '北溫帶' },
  { name: '日本-東京 (Tokyo)', lat: 35.6, lon: 139.7, region: '北溫帶' },
  { name: '台灣-嘉義 (Chiayi)', lat: 23.5, lon: 120.4, region: '北回歸線' },
  { name: '新加坡 (Singapore)', lat: 1.3, lon: 103.8, region: '赤道附近' },
  { name: '澳洲-雪梨 (Sydney)', lat: -33.9, lon: 151.2, region: '南半球' },
  { name: '紐西蘭-威靈頓 (Wellington)', lat: -41.3, lon: 174.8, region: '南半球' },
  { name: '南極圈 (Antarctic Circle)', lat: -66.5, lon: 0, region: '南寒帶' },
];

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>({
    dayOfYear: 172, // Start at Summer Solstice
    isPlaying: false,
    speed: 0.2,
    cameraFocus: 'orbit',
    tiltAngle: 23.5, // Default Earth tilt
    visibility: {
      equator: true,
      taiwan: true,
      arcticCircle: true,
      axis: true,
    }
  });

  const [selectedLocationIndex, setSelectedLocationIndex] = useState(0);

  // Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    
    if (state.isPlaying) {
      const animate = () => {
        setState(prev => {
          let nextDay = prev.dayOfYear + prev.speed;
          if (nextDay > 365) nextDay = 0;
          return { ...prev, dayOfYear: nextDay };
        });
        animationFrameId = requestAnimationFrame(animate);
      };
      animationFrameId = requestAnimationFrame(animate);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [state.isPlaying, state.speed]);

  // Derived State for UI
  const getSeasonInfo = (day: number, tilt: number): { season: Season; desc: string } => {
    // 1. Handle Special Tilt Cases First
    if (tilt < 2) {
      return {
        season: Season.Spring, // Default color
        desc: "【無四季狀態】當「地軸」幾乎垂直時（傾斜角接近 0°），陽光永遠直射赤道附近。觀察台灣和北極圈，它們每天受光的時間都固定，地球上沒有明顯的四季變化。"
      };
    }

    if (tilt > 80) {
      return {
        season: Season.Summer, // Use summer color for extreme
        desc: "【極端氣候】當「地軸」橫躺時（傾斜角接近 90°），地球會出現極端的半年白天、半年黑夜。這對生命來說是非常嚴苛的環境！"
      };
    }

    // 2. Standard Seasons Logic (approx 23.5 degrees)
    // Approx dates: Spring: 80, Summer: 172, Fall: 264, Winter: 355
    if (day >= 150 && day <= 200) {
      return { 
        season: Season.Summer, 
        desc: "【夏至】北半球傾向太陽。觀察「北極圈 (青色環)」：整圈都在光照下，這就是「永晝」，太陽24小時都不下山！對比「台灣 (綠點)」：雖然白天變長了，但太陽晚上還是會下山。" 
      };
    } else if (day >= 330 || day <= 20) {
      return { 
        season: Season.Winter, 
        desc: "【冬至】北半球遠離太陽。觀察「北極圈 (青色環)」：整圈都在陰影下，這就是「永夜」，整天都看不到太陽。對比「台灣 (綠點)」：雖然白天變短了，但我們還是看得到太陽。" 
      };
    } else if (day > 20 && day < 150) {
      return { 
        season: Season.Spring, 
        desc: "【春季】太陽光側面照射赤道。全球晝夜幾乎平分。觀察「北極圈 (青色環)」：原本全黑的區域，開始慢慢照得到光了，脫離了永夜的冬天。" 
      };
    } else {
      return { 
        season: Season.Autumn, 
        desc: "【秋季】太陽光側面照射赤道。北半球開始慢慢遠離太陽。觀察「北極圈 (青色環)」：日照時間越來越短，準備進入看不到太陽的冬天。" 
      };
    }
  };

  const { season, desc } = getSeasonInfo(state.dayOfYear, state.tiltAngle);
  
  // Calculate tilt in radians. 
  const tiltRadians = -state.tiltAngle * (Math.PI / 180);

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows camera={{ position: [0, 30, 70], fov: 35 }}>
          <color attach="background" args={['#020202']} />
          <Stars radius={200} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
          
          <ambientLight intensity={0.05} color="#ffffff" /> 
          
          <Sun />
          <OrbitPath />
          <Earth 
            dayOfYear={state.dayOfYear} 
            tilt={tiltRadians} 
            isRotating={true}
            visibility={state.visibility}
            selectedLocation={LOCATIONS[selectedLocationIndex]}
          />

          <OrbitControls 
            enablePan={false} 
            enableZoom={false}
            enableRotate={true}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2}
            target={[0, -6, 0]}
          />
        </Canvas>
      </div>

      {/* Header Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 pointer-events-none flex justify-between items-start">
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 inline-block px-6 py-3 rounded-full shadow-lg">
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-red-400">
            ☀️ 地球繞日軌道與四季
          </h1>
        </div>
      </div>

      {/* Controls & Info */}
      <Controls 
        state={state} 
        setState={setState} 
        season={season}
        description={desc}
        locations={LOCATIONS}
        selectedLocationIndex={selectedLocationIndex}
        onLocationChange={setSelectedLocationIndex}
      />
    </div>
  );
};

export default App;