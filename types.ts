declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      pointLight: any;
      group: any;
      mesh: any;
      sphereGeometry: any;
      cylinderGeometry: any;
      torusGeometry: any;
      meshBasicMaterial: any;
      meshStandardMaterial: any;
      color: any;
    }
  }
}

export enum Season {
  Spring = 'Spring',
  Summer = 'Summer',
  Autumn = 'Autumn',
  Winter = 'Winter',
}

export interface VisibilityState {
  equator: boolean;
  taiwan: boolean;
  arcticCircle: boolean;
  axis: boolean;
}

export interface LocationData {
  name: string;
  lat: number;
  lon: number;
  region: string;
}

export interface EarthProps {
  dayOfYear: number;
  tilt: number; // in radians
  isRotating: boolean;
  visibility: VisibilityState;
  selectedLocation: LocationData;
}

export interface SimulationState {
  dayOfYear: number; // 0 - 365
  isPlaying: boolean;
  speed: number;
  cameraFocus: 'orbit' | 'earth';
  tiltAngle: number; // degrees
  visibility: VisibilityState;
}