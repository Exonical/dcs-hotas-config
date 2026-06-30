'use client';

import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { applyAxisFilter } from '@/lib/dcs/axis-curve';
import { useProfileStore } from '@/state/profile-store';
import { useGamepadSnapshots } from '@/hooks/use-gamepads';
import { DEFAULT_AXIS_FILTER, type AxisFilter, type Binding } from '@/types/profile';
import type { AircraftAction } from '@/types/catalog';

interface AxisCalibrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  binding: Binding | null;
  action: AircraftAction | null;
  gamepadIndex: number | null;
}

const SIZE = 160;

export function AxisCalibrationDialog({
  open,
  onOpenChange,
  binding,
  action,
  gamepadIndex,
}: AxisCalibrationDialogProps) {
  const setAxisFilter = useProfileStore((s) => s.setAxisFilter);
  const snapshots = useGamepadSnapshots();
  const [filter, setFilter] = useState<AxisFilter>(
    binding?.filter ?? { ...DEFAULT_AXIS_FILTER },
  );

  // Reset local state whenever a new binding is opened.
  const bindingId = binding ? `${binding.actionId}:${binding.deviceInstanceId}` : null;
  const [lastBindingId, setLastBindingId] = useState<string | null>(null);
  if (open && bindingId !== lastBindingId) {
    setLastBindingId(bindingId);
    setFilter(binding?.filter ?? { ...DEFAULT_AXIS_FILTER });
  }

  const liveInput =
    gamepadIndex !== null && binding
      ? (snapshots.get(gamepadIndex)?.axes[binding.inputIndex] ?? 0)
      : 0;
  const liveOutput = applyAxisFilter(liveInput, filter);

  const curvePath = useMemo(() => {
    const points: string[] = [];
    for (let i = 0; i <= 40; i += 1) {
      const x = -1 + (2 * i) / 40;
      const y = applyAxisFilter(x, filter);
      const px = ((x + 1) / 2) * SIZE;
      const py = SIZE - ((y + 1) / 2) * SIZE;
      points.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return points.join(' ');
  }, [filter]);

  const dotX = ((liveInput + 1) / 2) * SIZE;
  const dotY = SIZE - ((liveOutput + 1) / 2) * SIZE;

  const update = (patch: Partial<AxisFilter>) => setFilter((f) => ({ ...f, ...patch }));

  const handleSave = () => {
    if (binding) setAxisFilter(binding.actionId, binding.deviceInstanceId, filter);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Calibrate axis</DialogTitle>
          <DialogDescription>
            {action?.name ?? 'Axis'} · {binding?.dcsKey}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-2">
            <svg
              width={SIZE}
              height={SIZE}
              className="rounded-md border bg-muted/30"
            >
              <line x1={SIZE / 2} y1={0} x2={SIZE / 2} y2={SIZE} stroke="hsl(var(--border))" />
              <line x1={0} y1={SIZE / 2} x2={SIZE} y2={SIZE / 2} stroke="hsl(var(--border))" />
              <path d={curvePath} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} />
              <circle cx={dotX} cy={dotY} r={5} fill="hsl(var(--success))" />
            </svg>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              in {liveInput.toFixed(2)} → out {liveOutput.toFixed(2)}
            </p>
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="invert">Invert</Label>
              <Switch
                id="invert"
                checked={filter.invert}
                onCheckedChange={(v) => update({ invert: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="slider">Slider (0–100%)</Label>
              <Switch
                id="slider"
                checked={filter.slider}
                onCheckedChange={(v) => update({ slider: v })}
              />
            </div>
            <RangeRow
              label="Deadzone"
              value={filter.deadzone}
              min={0}
              max={0.5}
              step={0.01}
              onChange={(v) => update({ deadzone: v })}
            />
            <RangeRow
              label="Curvature"
              value={filter.curvature[0] ?? 0}
              min={-1}
              max={1}
              step={0.05}
              onChange={(v) => update({ curvature: [v] })}
            />
            <RangeRow
              label="Saturation Y"
              value={filter.saturationY}
              min={0}
              max={1}
              step={0.01}
              onChange={(v) => update({ saturationY: v })}
            />
            <RangeRow
              label="Saturation X"
              value={filter.saturationX}
              min={0}
              max={1}
              step={0.01}
              onChange={(v) => update({ saturationX: v })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save calibration</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RangeRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <Label>{label}</Label>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary"
      />
    </div>
  );
}
