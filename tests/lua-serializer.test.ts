import { describe, expect, it } from 'vitest';
import { serializeDiff, type DiffModel } from '@/lib/dcs/lua-serializer';
import { DEFAULT_AXIS_FILTER } from '@/types/profile';

/**
 * Golden test: the serializer must reproduce the exact DCS `.diff.lua` format
 * (tab indentation, ["key"] indices, filter block ordering, name placement),
 * verified against real F/A-18C binding files.
 */
describe('serializeDiff', () => {
  it('produces DCS-native Lua for an axis + a button binding', () => {
    const diff: DiffModel = {
      axisDiffs: {
        a2001cdnil: {
          name: 'Pitch',
          added: [{ key: 'JOY_Y', filter: { ...DEFAULT_AXIS_FILTER } }],
        },
      },
      keyDiffs: {
        'd3003pnilu3003cd13vd1vpnilvu0': {
          name: 'Weapon Release Button',
          added: [{ key: 'JOY_BTN2' }],
        },
      },
    };

    const expected = [
      'local diff = {',
      '\t["axisDiffs"] = {',
      '\t\t["a2001cdnil"] = {',
      '\t\t\t["added"] = {',
      '\t\t\t\t[1] = {',
      '\t\t\t\t\t["filter"] = {',
      '\t\t\t\t\t\t["curvature"] = {',
      '\t\t\t\t\t\t\t[1] = 0,',
      '\t\t\t\t\t\t},',
      '\t\t\t\t\t\t["deadzone"] = 0,',
      '\t\t\t\t\t\t["invert"] = false,',
      '\t\t\t\t\t\t["saturationX"] = 1,',
      '\t\t\t\t\t\t["saturationY"] = 1,',
      '\t\t\t\t\t\t["slider"] = false,',
      '\t\t\t\t\t},',
      '\t\t\t\t\t["key"] = "JOY_Y",',
      '\t\t\t\t},',
      '\t\t\t},',
      '\t\t\t["name"] = "Pitch",',
      '\t\t},',
      '\t},',
      '\t["keyDiffs"] = {',
      '\t\t["d3003pnilu3003cd13vd1vpnilvu0"] = {',
      '\t\t\t["added"] = {',
      '\t\t\t\t[1] = {',
      '\t\t\t\t\t["key"] = "JOY_BTN2",',
      '\t\t\t\t},',
      '\t\t\t},',
      '\t\t\t["name"] = "Weapon Release Button",',
      '\t\t},',
      '\t},',
      '}',
      'return diff',
      '',
    ].join('\n');

    expect(serializeDiff(diff)).toBe(expected);
  });

  it('emits empty sections when there are no bindings', () => {
    const out = serializeDiff({ axisDiffs: {}, keyDiffs: {} });
    expect(out).toContain('["axisDiffs"] = {');
    expect(out).toContain('["keyDiffs"] = {');
    expect(out.endsWith('}\nreturn diff\n')).toBe(true);
  });

  it('escapes quotes in action names', () => {
    const out = serializeDiff({
      axisDiffs: {},
      keyDiffs: { x1: { name: 'Say "Hi"', added: [{ key: 'JOY_BTN1' }] } },
    });
    expect(out).toContain('["name"] = "Say \\"Hi\\"",');
  });

  it('orders entries deterministically by id', () => {
    const out = serializeDiff({
      axisDiffs: {},
      keyDiffs: {
        zzz: { name: 'Z', added: [{ key: 'JOY_BTN2' }] },
        aaa: { name: 'A', added: [{ key: 'JOY_BTN1' }] },
      },
    });
    expect(out.indexOf('["aaa"]')).toBeLessThan(out.indexOf('["zzz"]'));
  });
});
