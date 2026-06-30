import { describe, expect, it } from 'vitest';
import { buildDeviceDiff, buildExport, PLACEHOLDER_GUID } from '@/lib/dcs/export';
import { FA_18C } from '@/data/aircraft/fa-18c';
import type { Binding, DeviceInstance, Profile } from '@/types/profile';

function device(instanceId: string, name: string): DeviceInstance {
  return { instanceId, controllerId: 'virpil', dcsDeviceName: name, gamepadIndex: 0 };
}

function profile(devices: DeviceInstance[], bindings: Binding[]): Profile {
  return {
    id: 'p', name: 'Hornet', aircraftId: 'fa-18c', devices, bindings,
    createdAt: 0, updatedAt: 0, schemaVersion: 1,
  };
}

describe('buildDeviceDiff', () => {
  it('routes axis vs key bindings into the correct sections with real IDs', () => {
    const p = profile(
      [device('d1', 'VPC Stick MT-50CM3')],
      [
        { actionId: 'a2001cdnil', deviceInstanceId: 'd1', dcsKey: 'JOY_Y', inputKind: 'axis', inputIndex: 1 },
        {
          actionId: 'd3003pnilu3003cd13vd1vpnilvu0',
          deviceInstanceId: 'd1',
          dcsKey: 'JOY_BTN2',
          inputKind: 'button',
          inputIndex: 1,
        },
      ],
    );

    const diff = buildDeviceDiff(p, FA_18C, 'd1');
    expect(Object.keys(diff.axisDiffs)).toEqual(['a2001cdnil']);
    expect(diff.axisDiffs.a2001cdnil?.name).toBe('Pitch');
    expect(diff.axisDiffs.a2001cdnil?.added[0]?.filter).toBeDefined();
    expect(diff.keyDiffs['d3003pnilu3003cd13vd1vpnilvu0']?.name).toBe('Weapon Release Button');
    expect(diff.keyDiffs['d3003pnilu3003cd13vd1vpnilvu0']?.added[0]?.filter).toBeUndefined();
  });
});

describe('buildExport', () => {
  it('creates one file per bound device with placeholder GUID and DCS path', () => {
    const p = profile(
      [device('d1', 'VPC Stick MT-50CM3'), device('d2', 'VPC Throttle MT-50CM3')],
      [{ actionId: 'a2002cdnil', deviceInstanceId: 'd1', dcsKey: 'JOY_X', inputKind: 'axis', inputIndex: 0 }],
    );

    const files = buildExport(p, FA_18C);
    // Only d1 has a binding, so only one file is produced.
    expect(files).toHaveLength(1);
    const file = files[0]!;
    expect(file.fileName).toBe(`VPC Stick MT-50CM3 ${PLACEHOLDER_GUID}.diff.lua`);
    expect(file.relativePath).toBe(
      `FA-18C_hornet/joystick/VPC Stick MT-50CM3 ${PLACEHOLDER_GUID}.diff.lua`,
    );
    expect(file.content).toContain('["a2002cdnil"]');
    expect(file.content).toContain('return diff');
  });

  it('produces no files when nothing is bound', () => {
    const p = profile([device('d1', 'VPC Stick MT-50CM3')], []);
    expect(buildExport(p, FA_18C)).toHaveLength(0);
  });
});
