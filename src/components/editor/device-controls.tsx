
"use client";

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { RotateCw, ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEVICE_PRESETS, DevicePreset } from '@/app/editor/types';
import { Slider } from '@/components/ui/slider';

interface DeviceControlsProps {
  selectedDeviceId: string;
  setSelectedDeviceId: (id: string) => void;
  isLandscape: boolean;
  setIsLandscape: (l: boolean) => void;
  currentDevice: DevicePreset;
  zoom: number;
  setZoom: (z: number) => void;
}

export function DeviceControls({ selectedDeviceId, setSelectedDeviceId, isLandscape, setIsLandscape, currentDevice, zoom, setZoom }: DeviceControlsProps) {
  return (
    <div className="h-12 border-b bg-card/50 backdrop-blur-md flex items-center px-4 justify-between shrink-0">
      <div className="flex items-center gap-2">
        {DEVICE_PRESETS.map(device => (
          <Button 
            key={device.id} 
            variant={selectedDeviceId === device.id ? 'secondary' : 'ghost'} 
            size="sm" 
            className={cn("h-7 px-2 text-[10px]", selectedDeviceId === device.id && "bg-card text-primary shadow-sm")}
            onClick={() => setSelectedDeviceId(device.id)}
          >
            {device.name}
          </Button>
        ))}
        <Separator orientation="vertical" className="h-4 mx-2" />
        
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setIsLandscape(!isLandscape)}>
          <RotateCw className={cn("w-3 h-3 transition-transform", isLandscape && "rotate-90")} />
        </Button>

        <Separator orientation="vertical" className="h-4 mx-2" />
        
        <div className="flex items-center gap-3 px-2 group">
          <ZoomIn className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
          <div className="w-32">
            <Slider 
              value={[zoom]} 
              min={0.2} 
              max={1.5} 
              step={0.01} 
              onValueChange={([val]) => setZoom(val)}
              className="h-1 cursor-pointer"
            />
          </div>
          <span className="text-[9px] font-mono text-muted-foreground w-8">{Math.round(zoom * 100)}%</span>
        </div>
      </div>
      <div className="text-[10px] font-mono opacity-40">
        {currentDevice.width} x {currentDevice.height} DP
      </div>
    </div>
  );
}
