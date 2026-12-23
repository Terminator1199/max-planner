// Turns ClashKing's equipment.json into packages/gamedata/files/equipment.json.
import { EQUIPMENT_COLUMNS, type EquipmentFile } from "@max-planner/gamedata";

export interface CkEquipment {
  _id: number;
  name: string;
  rarity?: string;
  hero?: string;
  levels: {
    level: number;
    upgrade_cost?: { shiny_ore?: number; glowy_ore?: number; starry_ore?: number };
    required_blacksmith_level?: number;
    required_townhall?: number;
  }[];
}

/**
 * ClashKing lists on each level the ore to go on to the next one, as it does for research,
 * so the cost to reach level L is the one listed on level L - 1. The Blacksmith and Town
 * Hall listed on a level are what that level needs.
 */
export function normaliseEquipment(
  items: CkEquipment[],
  meta: { version: string; sources: Record<string, string> },
): EquipmentFile {
  const equipment = [...items]
    .sort((a, b) => a._id - b._id)
    .map((item) => {
      const rows = [...item.levels].sort((a, b) => a.level - b.level);
      const levels = rows.map((row, i) => {
        const cost = i === 0 ? undefined : rows[i - 1]!.upgrade_cost;
        return [
          row.level,
          cost?.shiny_ore ?? 0,
          cost?.glowy_ore ?? 0,
          cost?.starry_ore ?? 0,
          row.required_blacksmith_level ?? 1,
          row.required_townhall ?? 1,
        ];
      });
      return {
        id: item._id,
        name: item.name,
        hero: item.hero ?? "Unknown hero",
        rarity:
          (item.rarity ?? "").toLowerCase() === "epic" ? ("epic" as const) : ("common" as const),
        levels,
      };
    });
  return {
    version: meta.version,
    sources: meta.sources,
    columns: [...EQUIPMENT_COLUMNS],
    equipment,
  };
}
