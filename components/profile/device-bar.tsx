'use client';

import { Gamepad2, Trash2, Plus, CircleDot, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { CONTROLLERS, getController } from '@/data';
import { useProfileStore } from '@/state/profile-store';
import { useGamepadManager, useGamepadSnapshots } from '@/hooks/use-gamepads';
import { useHydrated } from '@/hooks/use-hydrated';
import type { DeviceInstance, Profile } from '@/types/profile';

interface DeviceBarProps {
  profile: Profile;
}

/**
 * Manage the profile's controllers: rename (affects export file name), link each
 * to a live gamepad slot so captures resolve to the right device, add another
 * controller, or remove one.
 */
export function DeviceBar({ profile }: DeviceBarProps) {
  useGamepadManager();
  const snapshots = useGamepadSnapshots();
  const mounted = useHydrated();

  const addDevice = useProfileStore((s) => s.addDevice);
  const removeDevice = useProfileStore((s) => s.removeDevice);
  const setDeviceName = useProfileStore((s) => s.setDeviceName);
  const setDeviceGamepadIndex = useProfileStore((s) => s.setDeviceGamepadIndex);

  const connected = mounted ? [...snapshots.values()].filter((s) => s.connected) : [];

  const isLive = (device: DeviceInstance) =>
    device.gamepadIndex !== null && snapshots.has(device.gamepadIndex);

  return (
    <div className="space-y-3">
      {profile.devices.map((device) => {
        const model = getController(device.controllerId);
        return (
          <Card key={device.instanceId}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-primary">
                {isLive(device) ? (
                  <CircleDot className="h-4 w-4 animate-pulse text-success" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground" />
                )}
                <Gamepad2 className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <Input
                  value={device.dcsDeviceName}
                  onChange={(e) => setDeviceName(device.instanceId, e.target.value)}
                  className="h-8 font-medium"
                  title="DCS device name (used in the exported file name)"
                />
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {model?.name ?? device.controllerId}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={device.gamepadIndex ?? ''}
                  onChange={(e) =>
                    setDeviceGamepadIndex(
                      device.instanceId,
                      e.target.value === '' ? null : Number(e.target.value),
                    )
                  }
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  title="Link to a connected controller"
                >
                  <option value="">Not linked</option>
                  {connected.map((s) => (
                    <option key={s.index} value={s.index}>
                      Slot {s.index}: {s.id.slice(0, 28)}
                    </option>
                  ))}
                </select>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  onClick={() => removeDevice(device.instanceId)}
                  title="Remove device"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <div className="flex flex-wrap gap-2">
        {CONTROLLERS.map((c) => (
          <Button
            key={c.id}
            size="sm"
            variant="outline"
            onClick={() => addDevice(c.id)}
            className={cn('text-xs')}
          >
            <Plus className="h-3.5 w-3.5" /> {c.name}
          </Button>
        ))}
      </div>

      {mounted && connected.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No live controllers detected yet. Press a button on your HOTAS, then link
          it above. You can still assign bindings once a controller is linked.
        </p>
      )}
    </div>
  );
}
