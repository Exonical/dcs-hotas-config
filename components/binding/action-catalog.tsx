'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  conflictKeySet,
  detectConflicts,
  findBindingsForAction,
} from '@/lib/bindings/engine';
import type { AircraftModule } from '@/types/catalog';
import type { Binding, Profile } from '@/types/profile';
import { ActionRow } from './action-row';

interface ActionCatalogProps {
  aircraft: AircraftModule;
  profile: Profile;
  onCalibrate?: (binding: Binding) => void;
}

const ALL = 'All';

export function ActionCatalog({ aircraft, profile, onCalibrate }: ActionCatalogProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(ALL);
  const [unboundOnly, setUnboundOnly] = useState(false);

  const conflicts = useMemo(() => conflictKeySet(detectConflicts(profile)), [profile]);
  const boundActionIds = useMemo(
    () => new Set(profile.bindings.map((b) => b.actionId)),
    [profile.bindings],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return aircraft.actions.filter((a) => {
      if (category !== ALL && a.category !== category) return false;
      if (unboundOnly && boundActionIds.has(a.id)) return false;
      if (q && !`${a.name} ${a.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [aircraft.actions, category, unboundOnly, query, boundActionIds]);

  const categories = useMemo(() => [ALL, ...aircraft.categories], [aircraft.categories]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search actions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch id="unbound-only" checked={unboundOnly} onCheckedChange={setUnboundOnly} />
          <Label htmlFor="unbound-only" className="cursor-pointer text-sm">
            Unbound only
          </Label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              category === c
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:bg-accent',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing {filtered.length} of {aircraft.actions.length} actions
        </span>
        {conflicts.size > 0 && (
          <Badge variant="destructive">{conflicts.size} conflict(s)</Badge>
        )}
      </div>

      <div className="space-y-2">
        {filtered.map((action) => (
          <ActionRow
            key={action.id}
            action={action}
            bindings={findBindingsForAction(profile.bindings, action.id)}
            devices={profile.devices}
            conflictKeys={conflicts}
            onCalibrate={onCalibrate}
          />
        ))}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No actions match your filters.
          </p>
        )}
      </div>
    </div>
  );
}
