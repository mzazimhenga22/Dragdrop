
export interface VFile {
  id: string;
  name: string;
  path: string;
  content: string;
  type: 'screen' | 'config' | 'json' | 'logic' | 'native';
}

export interface Asset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'icon';
}

export interface ProjectTheme {
  primary: string;
  secondary: string;
  background: string;
  radius: number;
}

export interface DevicePreset {
  id: string;
  name: string;
  platform: 'apple' | 'android' | 'tablet';
  width: number;
  height: number;
}

export const DEVICE_PRESETS: DevicePreset[] = [
  { id: 'iphone-15', name: 'iPhone 15', platform: 'apple', width: 375, height: 812 },
  { id: 'iphone-15-max', name: '15 Pro Max', platform: 'apple', width: 430, height: 932 },
  { id: 'pixel-8', name: 'Pixel 8', platform: 'android', width: 412, height: 915 },
  { id: 's24-ultra', name: 'S24 Ultra', platform: 'android', width: 450, height: 980 },
  { id: 'ipad-mini', name: 'iPad Mini', platform: 'apple', width: 768, height: 1024 },
  { id: 'pixel-tablet', name: 'Pixel Tablet', platform: 'android', width: 800, height: 1280 },
];
