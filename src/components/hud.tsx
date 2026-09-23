import { CLASS_BY_ID } from "@/lib/game/classes";
import { ITEM_BY_ID } from "@/lib/game/items";
import { derived, itemOf, xpToNext } from "@/lib/game/formulas";
import type { Character, EquipSlot, GameEvent } from "@/lib/game/types";
import { Button } from "./ui/button";
import { Meter } from "./ui/progress";

const SLOTS: EquipSlot[] = ["weapon", "armor", "boots", "relic"];
const SLOT_LABEL: Record<EquipSlot, string> = {
  weapon: "Arma",
  armor: "Armadura",
  boots: "Botas",
  relic: "Relíquia",
};

export function Hud({
  character,
  slotId,
  dispatch,
  onOpenSheet,
}: {
  character: Character;
  slotId: number;
  dispatch: (e: GameEvent) => void;
  onOpenSheet: () => void;
}) {
  const der = derived(character);
  const cls = CLASS_BY_ID[character.classId];
  const xpNeed = xpToNext(character.level);
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-surface/95 p-3 shadow-[var(--shadow-border)] backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onOpenSheet} className="text-left">
          <p className="font-display text-sm">{character.name}</p>
          <p className="text-[11px] text-muted">
            Nv. {character.level} · {cls?.stack.name} {character.classStacks}/{cls?.stack.max}
          </p>
        </button>
        <div className="min-w-[40%] flex-1 space-y-1">
          <Meter value={character.hp} max={der.hpMax} tone="hp" />
          <Meter value={character.mp} max={der.mpMax} tone="mp" />
          <Meter value={character.xp} max={xpNeed === Infinity ? character.xp || 1 : xpNeed} tone="xp" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Mini label="Fome" value={character.hunger} tone="hunger" />
        <Mini label="Sede" value={character.thirst} tone="thirst" />
      </div>
      <div className="flex flex-wrap gap-1">
        {cls?.skills.map((sk, i) => (
          <span key={sk.id} className="rounded-full bg-inset px-2 py-1 text-[10px] text-muted">
            {sk.name} · r{character.skillRanks[i]}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1">
        {SLOTS.map((slot) => {
          const it = itemOf(character.equipped[slot]);
          return (
            <button
              key={slot}
              type="button"
              className="truncate rounded-sm bg-inset px-1 py-2 text-[10px] text-muted"
              onClick={() => dispatch({ t: "unequip", slotId, slot })}
            >
              {it?.name ?? SLOT_LABEL[slot]}
            </button>
          );
        })}
      </div>
      <div className="flex max-h-16 flex-wrap gap-1 overflow-y-auto">
        {character.inventory.map((it) => {
          const def = ITEM_BY_ID[it.defId];
          return (
            <Button
              key={it.uid}
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-[10px]"
              onClick={() => {
                if (def?.slot) dispatch({ t: "equip", slotId, uid: it.uid });
                else dispatch({ t: "use-item", slotId, uid: it.uid });
              }}
            >
              {def?.name ?? it.defId}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function Mini({ label, value, tone }: { label: string; value: number; tone: "hunger" | "thirst" }) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-[10px] uppercase tracking-wider text-faint">
        <span>{label}</span>
        <span className="tabular-nums">{Math.round(value)}</span>
      </div>
      <Meter value={value} tone={tone} />
    </div>
  );
}
