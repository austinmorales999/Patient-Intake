import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Thermometer, Heart, Wind, Droplets, Activity } from 'lucide-react';

export default function VitalsForm({ vitals, onChange }) {
  const update = (field, value) => {
    onChange({ ...vitals, [field]: value === '' ? undefined : Number(value) });
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" /> Vital Signs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Thermometer className="h-3 w-3 text-red-500" /> Temperature (°F)
            </Label>
            <Input
              type="number"
              step="0.1"
              value={vitals.temperature ?? ''}
              onChange={e => update('temperature', e.target.value)}
              placeholder="98.6"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Heart className="h-3 w-3 text-red-500" /> Heart Rate (bpm)
            </Label>
            <Input
              type="number"
              value={vitals.heart_rate ?? ''}
              onChange={e => update('heart_rate', e.target.value)}
              placeholder="72"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Droplets className="h-3 w-3 text-blue-500" /> BP Systolic (mmHg)
            </Label>
            <Input
              type="number"
              value={vitals.blood_pressure_systolic ?? ''}
              onChange={e => update('blood_pressure_systolic', e.target.value)}
              placeholder="120"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Droplets className="h-3 w-3 text-blue-500" /> BP Diastolic (mmHg)
            </Label>
            <Input
              type="number"
              value={vitals.blood_pressure_diastolic ?? ''}
              onChange={e => update('blood_pressure_diastolic', e.target.value)}
              placeholder="80"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Wind className="h-3 w-3 text-teal-500" /> Respiratory Rate (/min)
            </Label>
            <Input
              type="number"
              value={vitals.respiratory_rate ?? ''}
              onChange={e => update('respiratory_rate', e.target.value)}
              placeholder="16"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              <Wind className="h-3 w-3 text-teal-500" /> O₂ Saturation (%)
            </Label>
            <Input
              type="number"
              value={vitals.oxygen_saturation ?? ''}
              onChange={e => update('oxygen_saturation', e.target.value)}
              placeholder="98"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
            <Label className="text-xs font-medium">
              Pain Level: {vitals.pain_level ?? 0}/10
            </Label>
            <Slider
              value={[vitals.pain_level ?? 0]}
              onValueChange={([v]) => onChange({ ...vitals, pain_level: v })}
              min={0}
              max={10}
              step={1}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground px-1">
              <span>No pain</span>
              <span>Moderate</span>
              <span>Worst pain</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}