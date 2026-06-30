'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Gamepad2, Trash2, Clock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getAircraft } from '@/data';
import { useProfileStore, useActiveProfile } from '@/state/profile-store';
import { ProfileSetup } from '@/components/profile/profile-setup';
import { ProfileHeader } from '@/components/profile/profile-header';
import { DeviceBar } from '@/components/profile/device-bar';
import { ActionCatalog } from '@/components/binding/action-catalog';
import { ExportDialog } from '@/components/profile/export-dialog';
import { AxisCalibrationDialog } from '@/components/binding/axis-calibration-dialog';
import type { Binding } from '@/types/profile';

/**
 * Top-level client orchestrator for the configuration experience. Hydrates the
 * profile store on mount, then shows either the profile chooser/setup or the
 * active profile's binding workspace.
 */
export function ConfigureWorkspace() {
  const hydrate = useProfileStore((s) => s.hydrate);
  const hydrated = useProfileStore((s) => s.hydrated);
  const profiles = useProfileStore((s) => s.profiles);
  const setActiveProfile = useProfileStore((s) => s.setActiveProfile);
  const deleteProfile = useProfileStore((s) => s.deleteProfile);
  const activeProfile = useActiveProfile();

  const [exportOpen, setExportOpen] = useState(false);
  const [calibrationTarget, setCalibrationTarget] = useState<Binding | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Until hydration completes we render a stable shell to avoid SSR mismatch.
  if (!hydrated) {
    return (
      <div className="container max-w-5xl py-10">
        <div className="h-40 animate-pulse rounded-lg border bg-card" />
      </div>
    );
  }

  if (activeProfile) {
    const aircraft = getAircraft(activeProfile.aircraftId);
    if (!aircraft) {
      return (
        <div className="container max-w-5xl py-10">
          <p className="text-sm text-destructive">
            Unknown aircraft “{activeProfile.aircraftId}”.
          </p>
          <Button variant="outline" onClick={() => setActiveProfile(null)} className="mt-4">
            Back to profiles
          </Button>
        </div>
      );
    }

    return (
      <div className="container max-w-5xl space-y-6 py-8">
        <ProfileHeader
          profile={activeProfile}
          aircraft={aircraft}
          onBack={() => setActiveProfile(null)}
          onExport={() => setExportOpen(true)}
        />
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Controllers
          </h2>
          <DeviceBar profile={activeProfile} />
        </section>
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Bindings
          </h2>
          <ActionCatalog
            aircraft={aircraft}
            profile={activeProfile}
            onCalibrate={setCalibrationTarget}
          />
        </section>

        <ExportDialog
          open={exportOpen}
          onOpenChange={setExportOpen}
          profile={activeProfile}
          aircraft={aircraft}
        />

        <AxisCalibrationDialog
          open={calibrationTarget !== null}
          onOpenChange={(o) => !o && setCalibrationTarget(null)}
          binding={calibrationTarget}
          action={
            calibrationTarget
              ? (aircraft.actions.find((a) => a.id === calibrationTarget.actionId) ?? null)
              : null
          }
          gamepadIndex={
            calibrationTarget
              ? (activeProfile.devices.find(
                  (d) => d.instanceId === calibrationTarget.deviceInstanceId,
                )?.gamepadIndex ?? null)
              : null
          }
        />
      </div>
    );
  }

  const savedProfiles = Object.values(profiles).sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="container max-w-2xl space-y-8 py-10">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Configure</h1>
      </div>

      {savedProfiles.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Saved profiles
          </h2>
          {savedProfiles.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setActiveProfile(p.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <Gamepad2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(p.updatedAt).toLocaleString()} · {p.bindings.length} bindings
                    </p>
                  </div>
                </button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  onClick={() => deleteProfile(p.id)}
                  title="Delete profile"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ProfileSetup />
    </div>
  );
}
