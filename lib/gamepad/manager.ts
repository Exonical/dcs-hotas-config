import {
  DEFAULT_DETECTION_OPTIONS,
  type DetectionOptions,
  type GamepadSnapshot,
  type RawInput,
} from '@/types/gamepad';
import { detectInput, snapshotBaseline } from './detection';

/**
 * Framework-agnostic gamepad polling engine.
 *
 * The browser Gamepad API has no "button pressed" event: connected pads must be
 * polled every animation frame. `GamepadManager` owns a single requestAnimation-
 * Frame loop, normalizes the live readings into {@link GamepadSnapshot}s, and
 * exposes:
 *  - `subscribe()` for live snapshot updates (UI indicators), and
 *  - `startCapture()` / capture polling for the "press to bind" assignment flow.
 *
 * It is deliberately UI-independent so it can be unit tested and reused.
 */

export type SnapshotListener = (snapshots: ReadonlyMap<number, GamepadSnapshot>) => void;
export type CaptureListener = (input: RawInput) => void;

interface CaptureSession {
  /** Restrict capture to a single gamepad, or null to accept any. */
  readonly gamepadIndex: number | null;
  baseline: Map<number, { buttons: number[]; axes: number[] }> | null;
  /** Frames to wait before arming, so a held button from the click doesn't latch. */
  warmupFrames: number;
  readonly onDetect: CaptureListener;
  readonly options: DetectionOptions;
}

function isGamepadSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function';
}

function normalize(pad: Gamepad): GamepadSnapshot {
  return {
    index: pad.index,
    id: pad.id,
    connected: pad.connected,
    buttons: pad.buttons.map((b) => b.value),
    axes: [...pad.axes],
    timestamp: pad.timestamp,
  };
}

export class GamepadManager {
  private rafId: number | null = null;
  private running = false;
  private snapshots = new Map<number, GamepadSnapshot>();
  private snapshotListeners = new Set<SnapshotListener>();
  private capture: CaptureSession | null = null;

  /** Whether the Gamepad API is available in this environment. */
  static get isSupported(): boolean {
    return isGamepadSupported();
  }

  /** Begin the polling loop. Safe to call repeatedly. */
  start(): void {
    if (this.running || !isGamepadSupported()) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.poll();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  /** Stop polling and release the animation frame. */
  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /** Current normalized snapshots, keyed by gamepad index. */
  getSnapshots(): ReadonlyMap<number, GamepadSnapshot> {
    return this.snapshots;
  }

  /** Subscribe to per-frame snapshot updates. Returns an unsubscribe function. */
  subscribe(listener: SnapshotListener): () => void {
    this.snapshotListeners.add(listener);
    return () => this.snapshotListeners.delete(listener);
  }

  /**
   * Begin a "press to bind" capture session. The next intentional input
   * (button press or axis movement) on the target gamepad resolves `onDetect`
   * and ends the session. A short warmup avoids latching an already-held input.
   */
  startCapture(
    onDetect: CaptureListener,
    gamepadIndex: number | null = null,
    options: DetectionOptions = DEFAULT_DETECTION_OPTIONS,
  ): void {
    this.capture = {
      gamepadIndex,
      baseline: null,
      warmupFrames: 6,
      onDetect,
      options,
    };
  }

  /** Cancel an in-progress capture session without detecting anything. */
  cancelCapture(): void {
    this.capture = null;
  }

  /** Whether a capture session is currently active. */
  get isCapturing(): boolean {
    return this.capture !== null;
  }

  private poll(): void {
    const pads = navigator.getGamepads?.() ?? [];
    const next = new Map<number, GamepadSnapshot>();
    for (const pad of pads) {
      if (pad) next.set(pad.index, normalize(pad));
    }
    this.snapshots = next;

    this.processCapture(next);

    for (const listener of this.snapshotListeners) listener(next);
  }

  private processCapture(snapshots: ReadonlyMap<number, GamepadSnapshot>): void {
    const session = this.capture;
    if (!session) return;

    // Establish baseline on first eligible frame.
    if (session.baseline === null) {
      session.baseline = new Map();
      for (const [index, snap] of snapshots) {
        if (session.gamepadIndex === null || session.gamepadIndex === index) {
          session.baseline.set(index, snapshotBaseline(snap));
        }
      }
      return;
    }

    if (session.warmupFrames > 0) {
      session.warmupFrames -= 1;
      return;
    }

    for (const [index, snap] of snapshots) {
      if (session.gamepadIndex !== null && session.gamepadIndex !== index) continue;
      const baseline = session.baseline.get(index);
      if (!baseline) {
        // A device connected mid-capture; seed its baseline and skip a frame.
        session.baseline.set(index, snapshotBaseline(snap));
        continue;
      }
      const detected = detectInput(baseline, snap, session.options);
      if (detected) {
        this.capture = null;
        session.onDetect(detected);
        return;
      }
    }
  }
}
