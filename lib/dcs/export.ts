import JSZip from 'jszip';
import type { AircraftModule } from '@/types/catalog';
import { DEFAULT_AXIS_FILTER, type Profile } from '@/types/profile';
import { serializeDiff, type DiffEntry, type DiffModel } from './lua-serializer';

/**
 * Builds DCS-importable export artifacts from a profile.
 *
 * Because browsers cannot read the DCS device GUID, we emit each device file
 * with the controller's DCS name and a zero placeholder GUID, then provide a
 * rename guide so the user can match it to their system (best-effort workflow).
 */

/** Zero GUID placeholder; the user renames the file to their real device GUID. */
export const PLACEHOLDER_GUID = '{00000000-0000-0000-0000-000000000000}';

export interface ExportedFile {
  deviceInstanceId: string;
  deviceName: string;
  /** File name as DCS expects it: `<name> {GUID}.diff.lua`. */
  fileName: string;
  /** Path relative to the DCS `Config/Input` folder. */
  relativePath: string;
  content: string;
  bindingCount: number;
}

/** Build the diff model for a single device from the profile's bindings. */
export function buildDeviceDiff(
  profile: Profile,
  aircraft: AircraftModule,
  deviceInstanceId: string,
): DiffModel {
  const actionsById = new Map(aircraft.actions.map((a) => [a.id, a]));
  const diff: DiffModel = { axisDiffs: {}, keyDiffs: {} };

  for (const binding of profile.bindings) {
    if (binding.deviceInstanceId !== deviceInstanceId) continue;
    const action = actionsById.get(binding.actionId);
    if (!action) continue;

    const entry: DiffEntry = {
      name: action.name,
      added: [
        {
          key: binding.dcsKey,
          filter:
            action.type === 'axis'
              ? (binding.filter ?? { ...DEFAULT_AXIS_FILTER })
              : undefined,
        },
      ],
    };

    if (action.type === 'axis') diff.axisDiffs[action.id] = entry;
    else diff.keyDiffs[action.id] = entry;
  }

  return diff;
}

/** Build one exported file per device that has at least one binding. */
export function buildExport(profile: Profile, aircraft: AircraftModule): ExportedFile[] {
  const files: ExportedFile[] = [];

  for (const device of profile.devices) {
    const deviceBindings = profile.bindings.filter(
      (b) => b.deviceInstanceId === device.instanceId,
    );
    if (deviceBindings.length === 0) continue;

    const diff = buildDeviceDiff(profile, aircraft, device.instanceId);
    const fileName = `${device.dcsDeviceName} ${PLACEHOLDER_GUID}.diff.lua`;
    files.push({
      deviceInstanceId: device.instanceId,
      deviceName: device.dcsDeviceName,
      fileName,
      relativePath: `${aircraft.dcsFolder}/joystick/${fileName}`,
      content: serializeDiff(diff),
      bindingCount: deviceBindings.length,
    });
  }

  return files;
}

/** Human-readable install + rename instructions bundled with the export. */
export function buildReadme(aircraft: AircraftModule, files: ExportedFile[]): string {
  const fileList = files
    .map((f) => `  - Config/Input/${f.relativePath}  (${f.bindingCount} bindings)`)
    .join('\n');

  return `DCS HOTAS Configurator export
================================

Aircraft: ${aircraft.name}
Generated: ${new Date().toISOString()}

WHAT'S IN THIS ZIP
------------------
${fileList}

HOW TO INSTALL
--------------
1. Close DCS World.
2. Open your DCS user folder, usually:
     C:\\Users\\<you>\\Saved Games\\DCS\\Config\\Input
   (Open Beta users: ...\\Saved Games\\DCS.openbeta\\Config\\Input)
3. Copy the "${aircraft.dcsFolder}" folder from this zip into that Input folder,
   merging with any existing folders.

IMPORTANT: MATCH YOUR DEVICE GUID
---------------------------------
DCS identifies each controller by a GUID that this tool cannot read from your
browser, so each file uses a placeholder GUID:
     ${PLACEHOLDER_GUID}

To make DCS load these bindings you must rename each file (and ideally have DCS
generate the correct name) as follows:

  Option A — Let DCS create the file name (recommended):
    1. Start DCS once with your controller connected and open the controls menu
       for ${aircraft.name}. This makes DCS create an (empty) file named:
         <Device Name> {YOUR-REAL-GUID}.diff.lua
       inside Config/Input/${aircraft.dcsFolder}/joystick/.
    2. Close DCS. Note the exact file name DCS created.
    3. Rename the matching file from this export to that exact name (keep the
       device name and the {GUID} from DCS), overwriting the empty one.

  Option B — Find the GUID yourself:
    1. Browse to Config/Input/${aircraft.dcsFolder}/joystick/.
    2. Existing files are named "<Device Name> {GUID}.diff.lua".
    3. Rename the export file's "${PLACEHOLDER_GUID}" to your device's {GUID}.
    4. Make the device name match exactly too.

ALWAYS back up your existing Input folder before copying files in.

Not affiliated with Eagle Dynamics.
`;
}

/** Bundle the exported files (under their DCS folder structure) + README into a zip. */
export async function buildZipBlob(
  aircraft: AircraftModule,
  files: ExportedFile[],
): Promise<Blob> {
  const zip = new JSZip();
  zip.file('README-IMPORT.txt', buildReadme(aircraft, files));
  for (const file of files) {
    zip.file(file.relativePath, file.content);
  }
  return zip.generateAsync({ type: 'blob' });
}

/** Trigger a browser download of a blob with the given file name. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
