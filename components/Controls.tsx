import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Info, MapPin, Globe, Sunrise, Sunset, Clock, Eye, ChevronDown, ChevronUp, X } from 'lucide-react';
import { SimulationState, Season, LocationData } from '../types';

interface ControlsProps {
  state: SimulationState;
  setState: React.Dispatch<React.SetStateAction<SimulationState>>;
  season: Season;
  description: string;
  locations: LocationData[];
  selectedLocationIndex: number;
  onLocationChange: (index: number) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  state,
  setState,
  season,
  description,
  locations,
  selectedLocationIndex,
  onLocationChange
}) => {
  const [isNoteCollapsed, setIsNoteCollapsed] = useState(false);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, dayOfYear: parseInt(e.target.value), isPlaying: false }));
  };

  const handleTiltChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, tiltAngle: parseFloat(e.target.value) }));
  };

  const resetTilt = () => {
    setState(prev => ({ ...prev, tiltAngle: 23.5 }));
  }

  const toggleVisibility = (key: keyof typeof state.visibility) => {
    setState(prev => ({
      ...prev,
      visibility: {
        ...prev.visibility,
        [key]: !prev.visibility[key]
      }
    }));
  };

  const togglePlay = () => setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));

  const getSeasonColor = (s: Season) => {
    switch (s) {
      case Season.Summer: return 'text-red-400';
      case Season.Winter: return 'text-blue-300';
      default: return 'text-green-300';
    }
  };

  // Convert Day of Year (1-365) to Date string (M/D)
  const getFormattedDate = (day: number) => {
    const d = Math.max(1, Math.floor(day));
    const date = new Date(2023, 0, d);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // --- Generic Daylight Calculation Logic ---
  const calculateDaylight = (latitude: number) => {
    const latRad = latitude * (Math.PI / 180);
    const tiltRad = state.tiltAngle * (Math.PI / 180);

    const dayOffset = state.dayOfYear - 172;
    const orbitAngle = (dayOffset / 365) * 2 * Math.PI;

    const declination = tiltRad * Math.cos(orbitAngle);
    const val = -Math.tan(latRad) * Math.tan(declination);

    if (val >= 1) return 0;   // Polar Night
    if (val <= -1) return 24; // Midnight Sun

    const omega = Math.acos(val);
    const hours = (omega * 2 * 180 / Math.PI) / 15;
    return hours;
  };

  const selectedLocation = locations[selectedLocationIndex];
  const daylightHours = calculateDaylight(selectedLocation.lat);
  const isMidnightSun = daylightHours >= 24;
  const isPolarNight = daylightHours <= 0;
  const currentDayInt = Math.floor(state.dayOfYear);

  const sunriseTime = 12 - (daylightHours / 2);
  const sunsetTime = 12 + (daylightHours / 2);

  const formatTime = (h: number) => {
    let hours = Math.floor(h);
    const minutes = Math.floor((h - hours) * 60);

    if (hours >= 24) hours -= 24;
    if (hours < 0) hours += 24;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {/* 1. TOP RIGHT: Observation Note */}
      <div className={`fixed top-4 right-4 z-40 transition-all duration-300 ease-in-out ${isNoteCollapsed ? 'w-auto' : 'w-80'}`}>
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          <div
            className="flex items-center justify-between p-3 bg-slate-800/50 cursor-pointer hover:bg-slate-800 transition-colors"
            onClick={() => setIsNoteCollapsed(!isNoteCollapsed)}
          >
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
              <Info size={16} />
              {!isNoteCollapsed && <span>觀察重點</span>}
            </div>
            <button className="text-slate-400 hover:text-white transition-colors">
              {isNoteCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
          </div>

          {!isNoteCollapsed && (
            <div className="p-4 text-sm text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto font-medium">
              {description}
            </div>
          )}
        </div>
      </div>

      {/* 2. BOTTOM DECK: Main Controls (Compact Mode) */}
      <div className="fixed bottom-0 left-0 right-0 h-auto md:h-44 bg-slate-950/90 backdrop-blur-xl border-t border-slate-700 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="container mx-auto px-4 h-full py-3 md:py-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center h-full">

            {/* [Cols 1-3] Time Control */}
            <div className="col-span-12 md:col-span-3 flex flex-col justify-center gap-3 h-full border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:pr-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className={`text-lg font-black ${getSeasonColor(season)} flex items-center gap-2`}>
                    {getSeasonTranslation(season)}
                  </span>
                  <span className="text-slate-400 font-mono text-xs font-bold">
                    {getFormattedDate(currentDayInt)} / 第 {currentDayInt} 天
                  </span>
                </div>
                <button
                  onClick={togglePlay}
                  className={`p-2.5 rounded-full shadow-lg transition-all active:scale-95 flex items-center justify-center ${state.isPlaying ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/30'}`}
                >
                  {state.isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                </button>
              </div>

              <div className="w-full">
                <input
                  type="range"
                  min="0"
                  max="365"
                  value={state.dayOfYear}
                  onChange={handleSliderChange}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-500 mt-1 font-mono tracking-wider">
                  <span>春分</span>
                  <span>夏至</span>
                  <span>秋分</span>
                  <span>冬至</span>
                </div>
              </div>
            </div>

            {/* [Cols 4-5] Tilt Control */}
            <div className="col-span-12 md:col-span-2 flex flex-col justify-center gap-2 h-full border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:px-2">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-400 font-bold tracking-wide">地軸傾斜角</label>
                <span className="text-lg font-mono font-black text-yellow-400">{state.tiltAngle.toFixed(1)}°</span>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="0.5"
                  value={state.tiltAngle}
                  onChange={handleTiltChange}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500 hover:accent-yellow-400"
                />
                <button onClick={resetTilt} className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors" title="重置角度">
                  <RotateCcw size={14} />
                </button>
              </div>
              <div className="text-[10px] text-slate-600 font-bold text-center">
                標準角度: 23.5°
              </div>
            </div>

            {/* [Cols 6-8] View & Location */}
            <div className="col-span-12 md:col-span-3 flex flex-col justify-center gap-3 h-full border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:px-4">
              {/* Location Select */}
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 font-bold tracking-wide flex items-center gap-1">
                  <MapPin size={12} /> 觀測地點
                </label>
                <div className="relative">
                  <select
                    value={selectedLocationIndex}
                    onChange={(e) => onLocationChange(Number(e.target.value))}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold py-2 pl-3 pr-8 rounded-lg border border-slate-700 focus:border-indigo-500 focus:outline-none appearance-none cursor-pointer transition-all"
                  >
                    {locations.map((loc, idx) => (
                      <option key={loc.name} value={idx}>{loc.name.split(' ')[0]}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-2">
                <ToggleBtn label="台灣" active={state.visibility.taiwan} onClick={() => toggleVisibility('taiwan')} color="bg-green-600" title="顯示台灣" />
                <ToggleBtn label="北極圈" active={state.visibility.arcticCircle} onClick={() => toggleVisibility('arcticCircle')} color="bg-cyan-500" title="顯示北極圈" />
                <ToggleBtn label="赤道" active={state.visibility.equator} onClick={() => toggleVisibility('equator')} color="bg-red-500" title="顯示赤道" />
                <ToggleBtn label="地軸" active={state.visibility.axis} onClick={() => toggleVisibility('axis')} color="bg-slate-500" title="顯示地軸" />
              </div>
            </div>

            {/* [Cols 9-12] Data Dashboard */}
            <div className="col-span-12 md:col-span-4 h-full pl-0 md:pl-2">
              <div className="bg-black/40 rounded-xl border border-white/5 p-3 h-full flex items-center justify-between relative overflow-hidden group hover:border-white/10 transition-colors">

                {/* Sunrise */}
                <div className="flex flex-col items-center z-10 w-20">
                  <span className="text-[10px] text-slate-500 font-bold mb-0.5 flex items-center gap-1 tracking-wide">日出</span>
                  <div className="flex items-center gap-1.5">
                    <Sunrise size={14} className="text-orange-400/80" />
                    <span className="text-base font-mono font-bold text-slate-200">
                      {isMidnightSun || isPolarNight ? '--:--' : formatTime(sunriseTime)}
                    </span>
                  </div>
                </div>

                {/* Core: Daylight Hours */}
                <div className="flex flex-col items-center justify-center z-10 relative flex-1">
                  <span className="text-[10px] text-blue-400 font-black tracking-widest mb-0.5">日照時數</span>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-mono font-black tracking-tighter ${isMidnightSun ? 'text-yellow-400' : isPolarNight ? 'text-blue-400' : 'text-white'}`}>
                      {daylightHours.toFixed(1)}
                    </span>
                    <span className="text-xs font-bold text-slate-500">hr</span>
                  </div>

                  {/* Polar Badges */}
                  {isMidnightSun && <span className="absolute -bottom-5 text-[10px] bg-yellow-400/20 text-yellow-300 px-2 py-0.5 rounded-full font-bold tracking-wider animate-pulse whitespace-nowrap">極地永晝</span>}
                  {isPolarNight && <span className="absolute -bottom-5 text-[10px] bg-blue-400/20 text-blue-300 px-2 py-0.5 rounded-full font-bold tracking-wider animate-pulse whitespace-nowrap">極地永夜</span>}
                </div>

                {/* Sunset */}
                <div className="flex flex-col items-center z-10 w-20">
                  <span className="text-[10px] text-slate-500 font-bold mb-0.5 flex items-center gap-1 tracking-wide">日落</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-mono font-bold text-slate-200">
                      {isMidnightSun || isPolarNight ? '--:--' : formatTime(sunsetTime)}
                    </span>
                    <Sunset size={14} className="text-indigo-400/80" />
                  </div>
                </div>

                {/* Background Glow */}
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full blur-[60px] opacity-20 pointer-events-none ${isMidnightSun ? 'bg-yellow-500' : isPolarNight ? 'bg-blue-600' : 'bg-white'}`}></div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

// Helper Subcomponent for Toggles
const ToggleBtn: React.FC<{ label: string; active: boolean; onClick: () => void; color: string; title?: string }> = ({ label, active, onClick, color, title }) => (
  <button
    onClick={onClick}
    title={title}
    className={`w-auto h-auto px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${active ? `${color} text-white border-transparent shadow-md` : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'}`}
  >
    {label}
  </button>
);

function getSeasonTranslation(s: Season) {
  switch (s) {
    case Season.Summer: return "夏季 (夏至)";
    case Season.Winter: return "冬季 (冬至)";
    case Season.Spring: return "春季 (春分)";
    case Season.Autumn: return "秋季 (秋分)";
  }
}