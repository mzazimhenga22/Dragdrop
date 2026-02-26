
"use client";

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEVICE_PRESETS, DevicePreset } from '@/app/editor/types';

interface DeviceControlsProps {
  selectedDeviceId: string;
  setSelectedDeviceId: (id: string) => void;
  isLandscape: boolean;
  setIsLandscape: (l: boolean) => void;
  currentDevice: DevicePreset;
}

export function DeviceControls({ selectedDeviceId, setSelectedDeviceId, isLandscape, setIsLandscape, currentDevice }: DeviceControlsProps) {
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
      </div>
      <div className="text-[10px] font-mono opacity-40">
        {currentDevice.width} x {currentDevice.height} DP
      </div>
    </div>
  );
}
