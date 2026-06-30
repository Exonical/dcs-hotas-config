'use client';

import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { computeProgress } from '@/lib/bindings/engine';
import type { AircraftModule } from '@/types/catalog';
import type { Profile } from '@/types/profile';

interface ProfileHeaderProps {
  profile: Profile;
  aircraft: AircraftModule;
  onBack: () => void;
  onExport: () => void;
}

export function ProfileHeader({ profile, aircraft, onBack, onExport }: ProfileHeaderProps) {
  const progress = computeProgress(aircraft, profile);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
            <ArrowLeft className="h-4 w-4" /> Profiles
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{profile.name}</h1>
            <p className="text-xs text-muted-foreground">
              {aircraft.name} · {profile.devices.length} device(s) ·{' '}
              {profile.bindings.length} binding(s)
            </p>
          </div>
        </div>
        <Button onClick={onExport} disabled={profile.bindings.length === 0}>
          <Download className="h-4 w-4" /> Export for DCS
        </Button>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Bindings</span>
          <Badge variant="secondary">
            {progress.bound}/{progress.total}
          </Badge>
        </div>
        <Progress value={progress.percent} />
        <p className="mt-2 text-xs text-muted-foreground">
          {progress.bound} of {progress.total} actions bound. Bind only what this
          device needs — nothing is required.
        </p>
      </div>
    </div>
  );
}
