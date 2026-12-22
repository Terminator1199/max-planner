// Ore needed to take hero equipment from one level to another.
import type { Equipment, Ore } from "@max-planner/gamedata";

export interface OreNeed {
  ore: Record<Ore, number>;
  /** Blacksmith level the target level needs. */
  blacksmith: number;
  /** Town Hall the target level needs. */
  townHall: number;
  /** The levels counted, after clamping to the equipment's range. */
  from: number;
  to: number;
}

/**
 * Ore to go from level `from` to level `to`: the sum of each level's cost above `from`
 * up to and including `to`. Levels are clamped to the equipment's range, and going
 * down or nowhere costs nothing.
 */
export function oresBetween(eq: Equipment, from: number, to: number): OreNeed {
  const max = eq.levels.length;
  const a = Math.max(1, Math.min(max, Math.floor(from)));
  const b = Math.max(1, Math.min(max, Math.floor(to)));
  const ore: Record<Ore, number> = { shiny: 0, glowy: 0, starry: 0 };
  for (let level = a + 1; level <= b; level++) {
    const row = eq.levels[level - 1]!;
    ore.shiny += row.ore.shiny;
    ore.glowy += row.ore.glowy;
    ore.starry += row.ore.starry;
  }
  const top = eq.levels[Math.max(a, b) - 1]!;
  return { ore, blacksmith: top.blacksmith, townHall: top.townHall, from: a, to: Math.max(a, b) };
}

/** Adds ore amounts together. */
export function sumOres(list: Record<Ore, number>[]): Record<Ore, number> {
  const total: Record<Ore, number> = { shiny: 0, glowy: 0, starry: 0 };
  for (const o of list) {
    total.shiny += o.shiny;
    total.glowy += o.glowy;
    total.starry += o.starry;
  }
  return total;
}
