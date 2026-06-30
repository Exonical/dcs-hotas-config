'use client';

import { useEffect, useRef, useState } from 'react';
import { Crosshair, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useInputCapture } from '@/hooks/use-gamepads';
import type { RawInput } from '@/types/gamepad';

/**
 * Demonstrates the "press to bind" capture flow in isolation: arm the detector,
 * press a control, and see the raw input that was detected. M4 reuses this same
 * `useInputCapture` hook to assign inputs to DCS actions.
 */
export function CaptureTester() {
  const { capture } = useInputCapture();
  const [armed, setArmed] = useState(false);
  const [last, setLast] = useState<RawInput | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);

  const arm = () => {
    setArmed(true);
    cancelRef.current = capture((input) => {
      setLast(input);
      setArmed(false);
      cancelRef.current = null;
    });
  };

  const cancel = () => {
    cancelRef.current?.();
    cancelRef.current = null;
    setArmed(false);
  };

  useEffect(() => () => cancelRef.current?.(), []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Crosshair className="h-5 w-5 text-primary" />
          Press-to-bind test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {armed ? (
          <div className="flex items-center justify-between rounded-md border border-primary bg-primary/10 px-4 py-3">
            <span className="animate-pulse-ring text-sm font-medium text-primary">
              Listening… press a button or move an axis
            </span>
            <Button size="sm" variant="ghost" onClick={cancel}>
              <X className="h-4 w-4" /> Cancel
            </Button>
          </div>
        ) : (
          <Button onClick={arm}>
            <Crosshair className="h-4 w-4" /> Detect next input
          </Button>
        )}

        {last && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Detected:</span>
            <Badge variant="secondary">
              {last.kind === 'button' ? `Button ${last.index + 1}` : `Axis ${last.index}`}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              slot {last.gamepadIndex} · value {last.value.toFixed(2)}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
