import { CLASS_BY_ID } from "@/lib/game/classes";
import type { CombatState, GameEvent } from "@/lib/game/types";
import { Button } from "./ui/button";
import { Meter } from "./ui/progress";

export function CombatView({
  combat,
  myActorId,
  isMaster,
  dispatch,
}: {
  combat: CombatState;
  myActorId: string | null;
  isMaster: boolean;
  dispatch: (e: GameEvent) => void;
}) {
  const current = combat.order[combat.turn] ?? null;
  const actor = combat.combatants.find((c) => c.id === current);
  const mine = current === myActorId;
  const enemies = combat.combatants.filter((c) => c.side === "enemy");
  const party = combat.combatants.filter((c) => c.side === "party");

  function act(skillIndex: number, targetId: string) {
    if (!current) return;
    dispatch({ t: "combat-act", actorId: current, skillIndex, targetId });
  }

  const defaultTarget = enemies.find((e) => e.hp > 0)?.id ?? enemies[0]?.id ?? current ?? "";

  return (
    <div className="flex h-full flex-col bg-inset p-3 text-fg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-lg">Combate</h2>
        <span className="text-[11px] uppercase tracking-wider text-faint">
          Turno · {actor?.name ?? "—"}
        </span>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2 overflow-hidden">
        <Column title="Grupo" units={party} current={current} />
        <Column title="Oposição" units={enemies} current={current} />
      </div>
      <div className="mt-2 max-h-20 overflow-y-auto text-[11px] leading-relaxed text-muted">
        {combat.log.slice(-6).map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {(mine || isMaster) &&
          actor &&
          actor.hp > 0 &&
          actor.skills.map((sk, i) => (
            <Button key={sk.id} size="sm" variant={i === 0 ? "default" : "secondary"} onClick={() => act(i, defaultTarget)}>
              {sk.name}
            </Button>
          ))}
        {isMaster && (
          <Button size="sm" variant="ghost" onClick={() => dispatch({ t: "end-combat", result: "flee" })}>
            Encerrar
          </Button>
        )}
      </div>
    </div>
  );
}

function Column({
  title,
  units,
  current,
}: {
  title: string;
  units: CombatState["combatants"];
  current: string | null;
}) {
  return (
    <div className="overflow-y-auto rounded-md bg-surface p-2 shadow-[var(--shadow-border)]">
      <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-faint">{title}</p>
      <ul className="space-y-2">
        {units.map((u) => (
          <li key={u.id} className={u.id === current ? "opacity-100" : "opacity-80"}>
            <div className="flex justify-between text-xs">
              <span>
                {u.name}
                {u.isBoss ? " · chefe" : ""}
                {u.classId ? ` · ${CLASS_BY_ID[u.classId]?.stack.name ?? ""}` : ""}
              </span>
              <span className="tabular-nums text-faint">nv.{u.level}</span>
            </div>
            <Meter value={u.hp} max={u.hpMax} tone="hp" className="mt-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}
