'use client';

import { useState } from 'react';
import { Plane, Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { AIRCRAFT, CONTROLLERS } from '@/data';
import { useProfileStore } from '@/state/profile-store';

/**
 * First-run setup: name the profile, pick an aircraft, and select the
 * controllers to configure. Creates the profile and seeds its devices.
 */
export function ProfileSetup() {
  const createProfile = useProfileStore((s) => s.createProfile);
  const addDevice = useProfileStore((s) => s.addDevice);

  const [name, setName] = useState('F/A-18C Profile');
  const [aircraftId, setAircraftId] = useState(AIRCRAFT[0]?.id ?? '');
  const [selectedControllers, setSelectedControllers] = useState<string[]>(
    CONTROLLERS[0] ? [CONTROLLERS[0].id] : [],
  );

  const toggleController = (id: string) =>
    setSelectedControllers((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );

  const handleCreate = () => {
    createProfile(aircraftId, name);
    for (const controllerId of selectedControllers) addDevice(controllerId);
  };

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Create a profile</CardTitle>
        <CardDescription>
          Choose an aircraft and the controllers you want to bind.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Profile name</Label>
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Hornet profile"
          />
        </div>

        <div className="space-y-2">
          <Label>Aircraft</Label>
          <div className="grid gap-2">
            {AIRCRAFT.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAircraftId(a.id)}
                className={cn(
                  'flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                  aircraftId === a.id
                    ? 'border-primary bg-primary/5'
                    : 'hover:bg-accent',
                )}
              >
                <Plane className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{a.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.actions.length} actions · {a.dcsFolder}
                  </p>
                </div>
                {aircraftId === a.id && <Check className="h-5 w-5 text-primary" />}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Controllers</Label>
          <div className="grid gap-2">
            {CONTROLLERS.map((c) => {
              const selected = selectedControllers.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleController(c.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                    selected ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded border',
                      selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                    )}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.manufacturer} · exports as “{c.dcsDeviceName}”
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <Button
          onClick={handleCreate}
          disabled={!aircraftId || selectedControllers.length === 0 || !name.trim()}
          className="w-full"
          size="lg"
        >
          <Plus className="h-4 w-4" /> Create profile
        </Button>
      </CardContent>
    </Card>
  );
}
