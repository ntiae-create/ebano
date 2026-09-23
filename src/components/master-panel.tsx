import type { ReactNode } from "react";
import { useState } from "react";
import { BOSS_TEMPLATES } from "@/lib/game/bosses";
import { CONTINENTS, CONTINENT_BY_ID } from "@/lib/game/continents";
import { MAX_BOSS_LEVEL, MAX_PLAYER_LEVEL } from "@/lib/game/constants";
import { ITEMS } from "@/lib/game/items";
import { uid } from "@/lib/game/formulas";
import type { GameEvent, TableState } from "@/lib/game/types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function MasterPanel({
  table,
  dispatch,
  onClose,
}: {
  table: TableState;
  dispatch: (e: GameEvent) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"jogadores" | "chefes" | "mundo">("jogadores");
  return (
    <aside className="flex h-full flex-col bg-surface text-fg shadow-[var(--shadow-border)]">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="font-display text-lg">Mestre</h2>
        <button type="button" className="text-xs text-muted hover:text-fg" onClick={onClose}>
          Fechar
        </button>
      </div>
      <div className="flex gap-1 px-3">
        {(["jogadores", "chefes", "mundo"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={
              tab === t
                ? "rounded-full bg-accent px-3 py-1 text-[11px] text-accent-fg"
                : "rounded-full px-3 py-1 text-[11px] text-muted hover:text-fg"
            }
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {tab === "jogadores" && <Players table={table} dispatch={dispatch} />}
        {tab === "chefes" && <Bosses table={table} dispatch={dispatch} />}
        {tab === "mundo" && <World table={table} dispatch={dispatch} />}
      </div>
    </aside>
  );
}

function Players({ table, dispatch }: { table: TableState; dispatch: (e: GameEvent) => void }) {
  return (
    <ul className="space-y-3">
      {table.slots.map((s) => {
        const ch = s.character;
        if (!ch) {
          return (
            <li key={s.id} className="text-xs text-faint">
              Lugar {s.id + 1} · vazio
            </li>
          );
        }
        return (
          <li key={s.id} className="rounded-md bg-raised p-3 shadow-[var(--shadow-border)]">
            <div className="flex items-center justify-between">
              <p className="text-sm">{ch.name}</p>
              <span className="tabular-nums text-[11px] text-faint">nv.{ch.level}</span>
            </div>
            <Row label="Vida">
              <input
                type="range"
                min={0}
                max={ch.hpMax}
                value={Math.round(ch.hp)}
                className="w-full"
                onChange={(e) => dispatch({ t: "patch-char", slotId: s.id, patch: { hp: Number(e.target.value) } })}
              />
            </Row>
            <Row label="Nível">
              <input
                type="range"
                min={1}
                max={MAX_PLAYER_LEVEL}
                value={ch.level}
                className="w-full"
                onChange={(e) =>
                  dispatch({ t: "patch-char", slotId: s.id, patch: { level: Number(e.target.value) } })
                }
              />
            </Row>
            <Row label="Fome">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(ch.hunger)}
                className="w-full"
                onChange={(e) => dispatch({ t: "patch-char", slotId: s.id, patch: { hunger: Number(e.target.value) } })}
              />
            </Row>
            <Row label="Sede">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(ch.thirst)}
                className="w-full"
                onChange={(e) => dispatch({ t: "patch-char", slotId: s.id, patch: { thirst: Number(e.target.value) } })}
              />
            </Row>
            <div className="mt-2 flex flex-wrap gap-1">
              <Button size="sm" variant="secondary" onClick={() => dispatch({ t: "grant-xp", slotId: s.id, amount: 400 })}>
                +XP
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => dispatch({ t: "give-item", slotId: s.id, defId: "carne" })}
              >
                Comida
              </Button>
              <select
                className="h-9 rounded-sm bg-inset px-2 text-xs text-fg"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) dispatch({ t: "give-item", slotId: s.id, defId: e.target.value });
                  e.target.value = "";
                }}
              >
                <option value="">Item…</option>
                {ITEMS.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Bosses({ table, dispatch }: { table: TableState; dispatch: (e: GameEvent) => void }) {
  const [level, setLevel] = useState(80);
  const [tpl, setTpl] = useState(BOSS_TEMPLATES[0]!.id);
  const [cont, setCont] = useState("valdara");
  return (
    <div className="space-y-4">
      <div className="rounded-md bg-raised p-3 shadow-[var(--shadow-border)]">
        <p className="mb-2 text-xs text-muted">Invocar chefe</p>
        <select
          className="mb-2 h-10 w-full rounded-sm bg-inset px-2 text-sm"
          value={tpl}
          onChange={(e) => setTpl(e.target.value)}
        >
          {BOSS_TEMPLATES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          className="mb-2 h-10 w-full rounded-sm bg-inset px-2 text-sm"
          value={cont}
          onChange={(e) => setCont(e.target.value)}
        >
          {CONTINENTS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <Row label={`Nível ${level}`}>
          <input
            type="range"
            min={1}
            max={MAX_BOSS_LEVEL}
            value={level}
            className="w-full"
            onChange={(e) => setLevel(Number(e.target.value))}
          />
        </Row>
        <Button
          className="mt-2 w-full"
          onClick={() => {
            const t = BOSS_TEMPLATES.find((b) => b.id === tpl)!;
            const hp = Math.floor(t.hpPer * level + 200);
            dispatch({
              t: "spawn-boss",
              boss: {
                id: uid("boss"),
                templateId: t.id,
                name: t.name,
                level,
                hp,
                hpMax: hp,
                continentId: cont,
                x: 20,
                y: 20,
                alive: true,
              },
            });
          }}
        >
          Colocar na mesa
        </Button>
      </div>
      <ul className="space-y-2">
        {table.bosses.map((b) => (
          <li key={b.id} className="rounded-md bg-raised p-3 text-sm shadow-[var(--shadow-border)]">
            <div className="flex justify-between">
              <span>
                {b.name} · {CONTINENT_BY_ID[b.continentId]?.name}
              </span>
              <span className="tabular-nums text-faint">nv.{b.level}</span>
            </div>
            <Row label="Vida">
              <input
                type="range"
                min={0}
                max={b.hpMax}
                value={b.hp}
                className="w-full"
                onChange={(e) =>
                  dispatch({ t: "patch-boss", id: b.id, patch: { hp: Number(e.target.value), alive: Number(e.target.value) > 0 } })
                }
              />
            </Row>
            <Row label="Nível">
              <input
                type="range"
                min={1}
                max={MAX_BOSS_LEVEL}
                value={b.level}
                className="w-full"
                onChange={(e) => dispatch({ t: "patch-boss", id: b.id, patch: { level: Number(e.target.value) } })}
              />
            </Row>
            {table.combat && (
              <Button
                size="sm"
                variant="ghost"
                className="mt-1"
                onClick={() => {
                  const c = table.combat?.combatants.find((x) => x.id === `boss:${b.id}`);
                  if (c) dispatch({ t: "patch-combatant", id: c.id, patch: { hp: b.hp, level: b.level } });
                }}
              >
                Aplicar no combate
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function World({ table, dispatch }: { table: TableState; dispatch: (e: GameEvent) => void }) {
  const [guild, setGuild] = useState("Lâmina Pálida");
  return (
    <div className="space-y-4">
      <div className="rounded-md bg-raised p-3 shadow-[var(--shadow-border)]">
        <p className="mb-2 text-xs text-muted">Tempo da mesa</p>
        <div className="flex gap-2">
          {[0, 1, 4, 12].map((s) => (
            <Button key={s} size="sm" variant={table.timeScale === s ? "default" : "secondary"} onClick={() => dispatch({ t: "set-time", scale: s })}>
              {s === 0 ? "Pausa" : `${s}×`}
            </Button>
          ))}
        </div>
      </div>
      <div className="rounded-md bg-raised p-3 shadow-[var(--shadow-border)]">
        <p className="mb-2 text-xs text-muted">Portais</p>
        <ul className="space-y-1">
          {table.portals.slice(0, 12).map((p) => (
            <li key={`${p.from}-${p.to}`} className="flex items-center justify-between text-xs">
              <span className="text-muted">
                {CONTINENT_BY_ID[p.from]?.name} → {CONTINENT_BY_ID[p.to]?.name}
              </span>
              <button
                type="button"
                className="text-accent"
                onClick={() => dispatch({ t: "unlock-portal", from: p.from, to: p.to })}
              >
                {p.unlocked ? "aberto" : "abrir"}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-md bg-raised p-3 shadow-[var(--shadow-border)]">
        <p className="mb-2 text-xs text-muted">Fundar guilda (Academia de Lúmen)</p>
        <div className="flex gap-2">
          <Input value={guild} onChange={(e) => setGuild(e.target.value)} />
          <Button
            variant="secondary"
            onClick={() => {
              const slot = table.slots.find((s) => s.character);
              if (slot) dispatch({ t: "found-guild", name: guild, slotId: slot.id });
            }}
          >
            Selo
          </Button>
        </div>
        <ul className="mt-2 space-y-1 text-xs text-muted">
          {table.guilds.map((g) => (
            <li key={g.id}>
              {g.name} · {g.members.length} membros
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-2 block">
      <span className="text-[10px] uppercase tracking-wider text-faint">{label}</span>
      {children}
    </label>
  );
}
