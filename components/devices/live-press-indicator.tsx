'use client';

import { cn } from '@/lib/utils';
import type { GamepadSnapshot } from '@/types/gamepad';

const BUTTON_PRESS_THRESHOLD = 0.5;

interface LivePressIndicatorProps {
  snapshot: GamepadSnapshot;
}

/**
 * Live visualization of a single gamepad's buttons and axes. Buttons light up
 * while pressed; axes render as bidirectional bars. Purely presentational and
 * re-rendered each animation frame by its parent.
 */
export function LivePressIndicator({ snapshot }: LivePressIndicatorProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Buttons ({snapshot.buttons.length})
        </p>
        <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 lg:grid-cols-16">
          {snapshot.buttons.map((value, i) => {
            const pressed = value >= BUTTON_PRESS_THRESHOLD;
            return (
              <div
                key={i}
                title={`Button ${i + 1}${pressed ? ' (pressed)' : ''}`}
                className={cn(
                  'flex h-7 items-center justify-center rounded border text-[10px] font-medium transition-colors',
                  pressed
                    ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_12px] shadow-primary/50'
                    : 'border-border bg-muted/40 text-muted-foreground',
                )}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Axes ({snapshot.axes.length})
        </p>
        <div className="space-y-2">
          {snapshot.axes.map((value, i) => (
            <AxisBar key={i} index={i} value={value} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AxisBar({ index, value }: { index: number; value: number }) {
  // Map [-1, 1] to a 0..100% position; the fill grows from center.
  const clamped = Math.max(-1, Math.min(1, value));
  const half = (Math.abs(clamped) / 2) * 100;
  const fromCenter = clamped >= 0 ? { left: '50%', width: `${half}%` } : { right: '50%', width: `${half}%` };

  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
        AX{index}
      </span>
      <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-muted">
        <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
        <div
          className="absolute inset-y-0 rounded-full bg-primary/80 transition-[width]"
          style={fromCenter}
        />
      </div>
      <span className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">
        {clamped.toFixed(2)}
      </span>
    </div>
  );
}
