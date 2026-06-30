'use client';

import { useMemo, useState } from 'react';
import { Download, FileCode, AlertTriangle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  buildExport,
  buildZipBlob,
  downloadBlob,
  PLACEHOLDER_GUID,
} from '@/lib/dcs/export';
import type { AircraftModule } from '@/types/catalog';
import type { Profile } from '@/types/profile';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: Profile;
  aircraft: AircraftModule;
}

/**
 * Builds and previews DCS `.diff.lua` files for the profile and downloads them
 * (with a README rename guide) as a zip that mirrors the DCS folder structure.
 */
export function ExportDialog({ open, onOpenChange, profile, aircraft }: ExportDialogProps) {
  const files = useMemo(
    () => buildExport(profile, aircraft),
    [profile, aircraft],
  );
  const [selected, setSelected] = useState(0);
  const [zipping, setZipping] = useState(false);

  const activeFile = files[selected] ?? files[0];

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const blob = await buildZipBlob(aircraft, files);
      const safeName = profile.name.replace(/[^a-z0-9-_]+/gi, '_');
      downloadBlob(blob, `${safeName}-dcs-bindings.zip`);
    } finally {
      setZipping(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Export for DCS</DialogTitle>
          <DialogDescription>
            One <code>.diff.lua</code> per device, bundled with install + rename
            instructions.
          </DialogDescription>
        </DialogHeader>

        {files.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nothing to export yet — assign at least one binding first.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <button
                  key={f.deviceInstanceId}
                  type="button"
                  onClick={() => setSelected(i)}
                  className={cn(
                    'flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                    i === selected
                      ? 'border-primary bg-primary/10'
                      : 'hover:bg-accent',
                  )}
                >
                  <FileCode className="h-3.5 w-3.5" />
                  {f.deviceName}
                  <Badge variant="secondary" className="text-[10px]">
                    {f.bindingCount}
                  </Badge>
                </button>
              ))}
            </div>

            {activeFile && (
              <div>
                <p className="mb-1 font-mono text-xs text-muted-foreground">
                  Config/Input/{activeFile.relativePath}
                </p>
                <pre className="max-h-64 overflow-auto rounded-md border bg-muted/50 p-3 font-mono text-xs leading-relaxed">
                  {activeFile.content}
                </pre>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/5 p-3 text-xs">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <p className="text-muted-foreground">
                Files use a placeholder GUID{' '}
                <code className="text-foreground">{PLACEHOLDER_GUID}</code>. After
                extracting into your <code>Saved Games/DCS/Config/Input</code>{' '}
                folder, rename each file&apos;s GUID to match your device (full
                steps are in <code>README-IMPORT.txt</code>). Back up your Input
                folder first.
              </p>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleDownloadZip} disabled={zipping}>
                {zipping ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download zip ({files.length} file{files.length > 1 ? 's' : ''})
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
