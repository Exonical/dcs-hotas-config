'use client';

import { useEffect, useRef, useState } from 'react';
import { Crosshair, X, Trash2, AlertTriangle, Sliders } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useProfileStore } from '@/state/profile-store';
import { useBindingAssignment, type AssignmentResult } from '@/hooks/use-binding-assignment';
import type { AircraftAction } from '@/types/catalog';
import type { Binding, DeviceInstance } from '@/types/profile';

interface ActionRowProps {
  action: AircraftAction;
  bindings: Binding[];
  devices: DeviceInstance[];
  conflictKeys: Set<string>;
  onCalibrate?: (binding: Binding) => void;
}

export function ActionRow({
  action,
  bindings,
  devices,
  conflictKeys,
  onCalibrate,
}: ActionRowProps) {
  const { assign } = useBindingAssignment();
  const clearActionBindings = useProfileStore((s) => s.clearActionBindings);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelRef.current?.(), []);

  const deviceName = (id: string) =>
    devices.find((d) => d.instanceId === id)?.dcsDeviceName ?? 'Device';

  const handleAssign = () => {
    setError(null);
    setListening(true);
    cancelRef.current = assign(action.id, (result: AssignmentResult) => {
      setListening(false);
      cancelRef.current = null;
      if (result.status === 'no-device') {
        setError('Could not match the input to a device. Connect/associate a controller first.');
      } else if (result.status === 'unmappable') {
        setError('That input could not be mapped to a DCS key.');
      }
    });
  };

  const handleCancel = () => {
    cancelRef.current?.();
    cancelRef.current = null;
    setListening(false);
  };

  const isBound = bindings.length > 0;
  const hasConflict = bindings.some((b) =>
    conflictKeys.has(`${b.deviceInstanceId}::${b.dcsKey}`),
  );

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-lg border px-4 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between',
        listening && 'border-primary bg-primary/5',
        hasConflict && 'border-destructive/60 bg-destructive/5',
        !listening && !hasConflict && 'bg-card',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{action.name}</span>
          {action.type === 'axis' && (
            <Badge variant="secondary" className="text-[10px]">
              Axis
            </Badge>
          )}
          {hasConflict && (
            <span title="Duplicate binding on this device">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{action.category}</p>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isBound &&
          bindings.map((b) => (
            <span
              key={`${b.deviceInstanceId}-${b.dcsKey}`}
              className="inline-flex items-center gap-1 rounded-md border bg-muted px-2 py-1 font-mono text-xs"
              title={deviceName(b.deviceInstanceId)}
            >
              {b.dcsKey}
              {action.type === 'axis' && onCalibrate && (
                <button
                  type="button"
                  onClick={() => onCalibrate(b)}
                  className="ml-1 text-muted-foreground hover:text-foreground"
                  title="Calibrate axis"
                >
                  <Sliders className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}

        {listening ? (
          <Button size="sm" variant="ghost" onClick={handleCancel}>
            <span className="animate-pulse-ring text-primary">Listening…</span>
            <X className="h-4 w-4" />
          </Button>
        ) : (
          <Button size="sm" variant={isBound ? 'outline' : 'default'} onClick={handleAssign}>
            <Crosshair className="h-4 w-4" />
            {isBound ? 'Reassign' : 'Assign'}
          </Button>
        )}

        {isBound && !listening && (
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 text-muted-foreground hover:text-destructive"
            onClick={() => clearActionBindings(action.id)}
            title="Clear binding"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
