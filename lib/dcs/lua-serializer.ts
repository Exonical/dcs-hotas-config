import type { AxisFilter } from '@/types/profile';

/**
 * Serializes a DCS input "diff" into the exact Lua format DCS writes to
 * `Config/Input/<aircraft>/joystick/<device>.diff.lua`.
 *
 * The format is a Lua module returning a table with `axisDiffs` and `keyDiffs`
 * maps. Each entry has an `added` list of `{ key = "JOY_..." }` (axes also carry
 * a `filter` table) plus a human-readable `name`. DCS uses tab indentation and
 * `["key"]` string indices; we reproduce that precisely so the output looks
 * native and diffs cleanly. Verified against real F/A-18C `.diff.lua` files.
 */

const TAB = '\t';

function indent(level: number): string {
  return TAB.repeat(level);
}

function escapeLuaString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/** Format a number the way DCS does: integers without a decimal point. */
function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n);
}

/** One physical key added to an action, optionally with an axis filter. */
export interface DiffAdded {
  key: string;
  filter?: AxisFilter;
}

/** A single action entry within axisDiffs/keyDiffs. */
export interface DiffEntry {
  name: string;
  added: DiffAdded[];
}

/** The complete diff model for one device. */
export interface DiffModel {
  axisDiffs: Record<string, DiffEntry>;
  keyDiffs: Record<string, DiffEntry>;
}

function serializeFilter(filter: AxisFilter, level: number): string[] {
  const lines: string[] = [];
  lines.push(`${indent(level)}["filter"] = {`);
  lines.push(`${indent(level + 1)}["curvature"] = {`);
  filter.curvature.forEach((c, i) => {
    lines.push(`${indent(level + 2)}[${i + 1}] = ${formatNumber(c)},`);
  });
  lines.push(`${indent(level + 1)}},`);
  lines.push(`${indent(level + 1)}["deadzone"] = ${formatNumber(filter.deadzone)},`);
  lines.push(`${indent(level + 1)}["invert"] = ${filter.invert},`);
  lines.push(`${indent(level + 1)}["saturationX"] = ${formatNumber(filter.saturationX)},`);
  lines.push(`${indent(level + 1)}["saturationY"] = ${formatNumber(filter.saturationY)},`);
  lines.push(`${indent(level + 1)}["slider"] = ${filter.slider},`);
  lines.push(`${indent(level)}},`);
  return lines;
}

function serializeEntry(id: string, entry: DiffEntry, level: number): string[] {
  const lines: string[] = [];
  lines.push(`${indent(level)}["${escapeLuaString(id)}"] = {`);
  lines.push(`${indent(level + 1)}["added"] = {`);
  entry.added.forEach((add, i) => {
    lines.push(`${indent(level + 2)}[${i + 1}] = {`);
    if (add.filter) {
      lines.push(...serializeFilter(add.filter, level + 3));
    }
    lines.push(`${indent(level + 3)}["key"] = "${escapeLuaString(add.key)}",`);
    lines.push(`${indent(level + 2)}},`);
  });
  lines.push(`${indent(level + 1)}},`);
  lines.push(`${indent(level + 1)}["name"] = "${escapeLuaString(entry.name)}",`);
  lines.push(`${indent(level)}},`);
  return lines;
}

function serializeSection(
  sectionKey: 'axisDiffs' | 'keyDiffs',
  entries: Record<string, DiffEntry>,
  level: number,
): string[] {
  const lines: string[] = [];
  lines.push(`${indent(level)}["${sectionKey}"] = {`);
  // Deterministic ordering by id (sorted), matching DCS's stable output.
  for (const id of Object.keys(entries).sort()) {
    const entry = entries[id];
    if (entry) lines.push(...serializeEntry(id, entry, level + 1));
  }
  lines.push(`${indent(level)}},`);
  return lines;
}

/** Serialize a full diff model to a DCS-compatible `.diff.lua` string. */
export function serializeDiff(diff: DiffModel): string {
  const lines: string[] = [];
  lines.push('local diff = {');
  lines.push(...serializeSection('axisDiffs', diff.axisDiffs, 1));
  lines.push(...serializeSection('keyDiffs', diff.keyDiffs, 1));
  lines.push('}');
  lines.push('return diff');
  return lines.join('\n') + '\n';
}
