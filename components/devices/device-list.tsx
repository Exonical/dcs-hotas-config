'use client';

import { Gamepad2, Usb, AlertTriangle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useGamepadManager, useGamepadSnapshots } from '@/hooks/use-gamepads';
import { useHydrated } from '@/hooks/use-hydrated';
import { LivePressIndicator } from './live-press-indicator';

/**
 * Lists every connected gamepad with a live button/axis indicator. Doubles as a
 * "test your controller" diagnostics view. Handles the unsupported-browser and
 * no-devices-yet states explicitly, since the Gamepad API only reveals a device
 * after its first input.
 */
export function DeviceList() {
  const { supported } = useGamepadManager();
  const snapshots = useGamepadSnapshots();
  const mounted = useHydrated();

  // The support check relies on `navigator`, which is absent during SSR. Render
  // a stable placeholder until mounted so hydration matches.
  if (!mounted) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Detecting controllers…
        </CardContent>
      </Card>
    );
  }

  if (!supported) {
    return (
      <Card className="border-warning/40">
        <CardHeader>
          <div className="flex items-center gap-2 text-warning">
            <AlertTriangle className="h-5 w-5" />
            <CardTitle className="text-base">Gamepad API unavailable</CardTitle>
          </div>
          <CardDescription>
            This browser does not expose the Gamepad API. Use a recent version of
            Chrome, Edge, or Firefox over HTTPS.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const devices = [...snapshots.values()].filter((s) => s.connected);

  if (devices.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <Usb className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">No controllers detected yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Press any button or move an axis on your HOTAS. Browsers only reveal
              a device after its first input.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {devices.map((snapshot) => (
        <Card key={snapshot.index}>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">{snapshot.id}</CardTitle>
              </div>
              <Badge variant="success">Connected</Badge>
            </div>
            <CardDescription>
              Slot {snapshot.index} · {snapshot.buttons.length} buttons ·{' '}
              {snapshot.axes.length} axes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LivePressIndicator snapshot={snapshot} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
