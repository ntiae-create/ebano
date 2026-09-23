import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useP2PRoom } from "@/lib/multiplayer";
import { applyEvent, combatantFromChar, makeMob } from "@/lib/game/apply";
import { CONTINENT_BY_ID } from "@/lib/game/continents";
import { START_X, START_Y } from "@/lib/game/continents";
import { generateDungeon } from "@/lib/game/dungeon";
import { uid } from "@/lib/game/formulas";
import { getPeerId, getStoredName, loadTable, saveTable } from "@/lib/game/storage";
import { emptyTable, randomMobName } from "@/lib/game/world";
import { BOSS_TEMPLATES } from "@/lib/game/bosses";
import type { Character, CombatState, GameEvent, TableState } from "@/lib/game/types";
import { CharacterCard } from "./character-card";
import { CharacterCreator } from "./character-creator";
import { CombatView } from "./combat-view";
import { Hud } from "./hud";
import { MapView } from "./map-view";
import { MasterPanel } from "./master-panel";
import { Button } from "./ui/button";

type NetMsg =
  | { kind: "intent"; event: GameEvent }
  | { kind: "event"; event: GameEvent }
  | { kind: "snapshot"; state: TableState }
  | { kind: "hello" };

export function MesaApp({ code }: { code: string }) {
  const peerId = useMemo(() => getPeerId(), []);
  const playerName = useMemo(() => getStoredName() || "Jogador", []);
  const p2p = useP2PRoom({ room: code, name: playerName, selfId: peerId });
  const [table, setTable] = useState<TableState>(() => loadTable(code) ?? emptyTable(code, peerId));
  const tableRef = useRef(table);
  tableRef.current = table;
  const [slotId, setSlotId] = useState<number | null>(() => table.slots.find((s) => s.occupantPeerId === peerId)?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [masterOpen, setMasterOpen] = useState(false);
  const [mapMode, setMapMode] = useState<"world" | "continent" | "dungeon">("continent");
  const [toast, setToast] = useState<string | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const lastMove = useRef(0);
  const pendingPortal = useRef<{ from: string; to: string } | null>(null);

  const isMaster = table.masterPeerId === peerId || p2p.peers.length === 0;

  const applyLocal = useCallback((event: GameEvent) => {
    setTable((prev) => applyEvent(prev, event));
  }, []);

  const dispatch = useCallback(
    (event: GameEvent) => {
      if (isMaster) {
        applyLocal(event);
        p2p.send({ kind: "event", event } satisfies NetMsg);
      } else {
        p2p.send({ kind: "intent", event } satisfies NetMsg);
      }
    },
    [applyLocal, isMaster, p2p],
  );

  useEffect(() => {
    return p2p.onMessage((from, data) => {
      const msg = data as NetMsg;
      if (!msg || typeof msg !== "object" || !("kind" in msg)) return;
      if (msg.kind === "snapshot") {
        setTable(msg.state);
        return;
      }
      if (msg.kind === "hello") {
        const st = tableRef.current;
        const ids = [peerId, ...p2p.peers.map((p) => p.id).filter((id) => id !== from)];
        ids.sort();
        if (ids[0] === peerId) p2p.send({ kind: "snapshot", state: st } satisfies NetMsg, from);
        return;
      }
      if (msg.kind === "event") {
        applyLocal(msg.event);
        return;
      }
      if (msg.kind === "intent" && isMaster) {
        applyLocal(msg.event);
        p2p.send({ kind: "event", event: msg.event } satisfies NetMsg);
      }
    });
  }, [p2p, peerId, applyLocal, isMaster]);

  useEffect(() => {
    if (!p2p.joined) return;
    p2p.send({ kind: "hello" } satisfies NetMsg);
  }, [p2p.joined, p2p.send]);

  useEffect(() => {
    saveTable(table);
  }, [table]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc += dt;
      if (isMaster && acc >= 0.35) {
        applyLocal({ t: "tick", dt: acc });
        acc = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isMaster, applyLocal]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      keysRef.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    const clear = () => keysRef.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const mySlot = slotId != null ? table.slots[slotId] : undefined;
  const me = mySlot?.character ?? null;

  useEffect(() => {
    if (!isMaster || !table.combat) return;
    const currentId = table.combat.order[table.combat.turn];
    const actor = table.combat.combatants.find((c) => c.id === currentId);
    if (!actor || actor.side !== "enemy" || actor.hp <= 0) return;
    const t = window.setTimeout(() => {
      const target = table.combat?.combatants.find((c) => c.side === "party" && c.hp > 0);
      if (target && currentId) dispatch({ t: "combat-act", actorId: currentId, skillIndex: 1, targetId: target.id });
    }, 700);
    return () => clearTimeout(t);
  }, [table.combat, isMaster, dispatch]);

  function claim(id: number) {
    dispatch({ t: "claim-slot", peerId, name: playerName, slotId: id });
    setSlotId(id);
    const slot = table.slots[id];
    if (!slot?.character) setCreating(true);
  }

  function startCombat(combat: CombatState) {
    dispatch({ t: "start-combat", combat });
  }

  function fightMobs(names: string[], level: number, boss?: { id: string; name: string; level: number }) {
    if (!me || slotId == null) return;
    const party = table.slots
      .filter((s) => s.character && s.character.continentId === me.continentId)
      .map((s) => combatantFromChar(s.id, s.character!));
    const enemies = names.map((n, i) => makeMob(`mob:${uid()}`, n, level, false));
    if (boss) enemies.push(makeMob(`boss:${boss.id}`, boss.name, boss.level, true));
    const combatants = [...party, ...enemies];
    const order = combatants.map((c) => c.id);
    startCombat({
      id: uid("cb"),
      turn: 0,
      order,
      combatants,
      log: [`Encontro em ${CONTINENT_BY_ID[me.continentId]?.name}.`],
      continentId: me.continentId,
    });
  }

  function onWalk(x: number, y: number, facing: number) {
    if (slotId == null) return;
    const now = performance.now();
    if (now - lastMove.current < 80) {
      setTable((prev) => applyEvent(prev, { t: "move", slotId, x, y, facing }));
      return;
    }
    lastMove.current = now;
    dispatch({ t: "move", slotId, x, y, facing });
  }

  const filled = table.slots.filter((s) => s.character).length;

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-display text-lg tracking-tight">
            Ébano
          </Link>
          <span className="hidden text-[11px] uppercase tracking-[0.16em] text-faint sm:inline">mesa {code}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <span className="tabular-nums">{filled}/10</span>
          <span>{p2p.peers.filter((p) => p.connectionState === "connected").length} ao vivo</span>
          {isMaster && (
            <Button size="sm" variant="secondary" onClick={() => setMasterOpen(true)}>
              Mestre
            </Button>
          )}
          {me && (
            <Button size="sm" variant="ghost" onClick={() => setMapMode((m) => (m === "world" ? "continent" : "world"))}>
              {mapMode === "world" ? "Continente" : "Mapamúndi"}
            </Button>
          )}
        </div>
      </header>

      {creating && slotId != null ? (
        <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10">
          <CharacterCreator
            onCancel={() => setCreating(false)}
            onConfirm={(ch) => {
              dispatch({ t: "create-char", slotId, character: ch });
              setCreating(false);
              setMapMode("continent");
            }}
          />
        </div>
      ) : !me ? (
        <SlotPicker table={table} peerId={peerId} isMaster={isMaster} onClaim={claim} onMaster={(id) => dispatch({ t: "set-master", peerId: id })} />
      ) : (
        <div className="grid flex-1 grid-cols-1 gap-3 px-3 pb-3 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_minmax(0,220px)]">
          <SlotColumn slots={table.slots.slice(0, 5)} selected={slotId} onPick={claim} />
          <section className="relative flex min-h-[52vh] flex-col overflow-hidden rounded-2xl bg-inset p-2 shadow-[var(--shadow-border)] lg:min-h-0">
            <div className="mb-1 flex items-center justify-between px-2 text-[10px] uppercase tracking-[0.16em] text-faint">
              <span>
                {mapMode === "world"
                  ? "Mapamúndi · 22 continentes"
                  : mapMode === "dungeon"
                    ? `Masmorra · ${table.dungeon?.seed ?? ""}`
                    : CONTINENT_BY_ID[me.continentId]?.name}
              </span>
              <span>WASD · tocar no mapa</span>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl">
              {table.combat ? (
                <CombatView
                  combat={table.combat}
                  myActorId={slotId != null ? `slot:${slotId}` : null}
                  isMaster={isMaster}
                  dispatch={dispatch}
                />
              ) : (
                <MapView
                  table={table}
                  me={me}
                  mode={table.dungeon ? "dungeon" : mapMode}
                  keysRef={keysRef}
                  onWalk={onWalk}
                  onSelectContinent={(id) => {
                    const p = table.portals.find((x) => x.from === me.continentId && x.to === id && x.unlocked);
                    if (p || isMaster) {
                      dispatch({ t: "enter-continent", slotId: slotId!, continentId: id, x: START_X, y: START_Y });
                      setMapMode("continent");
                    } else setToast("Portal trancado. Derrote o guardião ou peça ao mestre.");
                  }}
                  onPortal={(from, to) => {
                    const p = table.portals.find((x) => x.from === from && x.to === to);
                    if (!p) return;
                    if (p.unlocked) {
                      dispatch({ t: "enter-continent", slotId: slotId!, continentId: to, x: START_X, y: START_Y });
                      setMapMode("continent");
                      return;
                    }
                    pendingPortal.current = { from, to };
                    fightMobs([], p.guardianLevel, { id: `guard-${from}-${to}`, name: p.guardianName, level: p.guardianLevel });
                  }}
                  onTreasure={(id) => dispatch({ t: "open-treasure", id, slotId: slotId! })}
                  onNpc={(id) => {
                    const n = table.npcs.find((x) => x.id === id);
                    if (n) setToast(`${n.name}, ${n.title}: ${n.line}`);
                  }}
                  onDungeon={() => {
                    if (table.dungeon) {
                      dispatch({ t: "leave-dungeon" });
                      return;
                    }
                    const seed = `${code}-${me.continentId}-${Math.floor(table.simTime)}`;
                    dispatch({ t: "enter-dungeon", dungeon: generateDungeon(seed, me.continentId) });
                  }}
                  onBoss={(id) => {
                    const b = table.bosses.find((x) => x.id === id);
                    if (b) fightMobs([], b.level, { id: b.id, name: b.name, level: b.level });
                  }}
                />
              )}
              {table.dungeon && !table.combat && (
                <DungeonDock
                  table={table}
                  onRoom={(roomId) => {
                    dispatch({ t: "dungeon-room", roomId });
                    const room = table.dungeon?.rooms.find((r) => r.id === roomId);
                    if (!room || room.cleared) return;
                    if (room.kind === "combat" || room.kind === "boss") {
                      const lvl = Math.max(1, (me.level ?? 1) + (room.kind === "boss" ? 8 : 2));
                      const n = room.kind === "boss" ? 1 : 2;
                      const names = Array.from({ length: n }, (_, i) => randomMobName(`${table.dungeon!.seed}-${roomId}-${i}`));
                      const tpl = BOSS_TEMPLATES[roomId % BOSS_TEMPLATES.length]!;
                      fightMobs(names, lvl, room.kind === "boss" ? { id: `d-${roomId}`, name: tpl.name, level: lvl + 12 } : undefined);
                    }
                    if (room.kind === "treasure") dispatch({ t: "give-item", slotId: slotId!, defId: "gema" });
                    if (room.kind === "shrine") {
                      dispatch({
                        t: "patch-char",
                        slotId: slotId!,
                        patch: { hunger: 100, thirst: 100, hp: me.hpMax },
                      });
                    }
                    if (room.kind === "npc") setToast("Um residente da masmorra: “A semente muda o corredor, nunca o fim.”");
                  }}
                  onLeave={() => dispatch({ t: "leave-dungeon" })}
                />
              )}
              <TouchPad keysRef={keysRef} />
            </div>
            {toast && (
              <button type="button" className="mt-2 rounded-md bg-raised px-3 py-2 text-left text-xs text-muted" onClick={() => setToast(null)}>
                {toast}
              </button>
            )}
            <div className="mt-2">
              <Hud character={me} slotId={slotId!} dispatch={dispatch} onOpenSheet={() => setSheetOpen(true)} />
            </div>
          </section>
          <SlotColumn slots={table.slots.slice(5)} selected={slotId} onPick={claim} />
        </div>
      )}

      {sheetOpen && me && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-bg/70 p-4 sm:items-center" onClick={() => setSheetOpen(false)}>
          <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <CharacterCard character={me} phase="after" />
            <p className="mt-2 text-xs text-muted">
              {CONTINENT_BY_ID[me.continentId]?.lore}
            </p>
            <Button className="mt-3 w-full" variant="secondary" onClick={() => setSheetOpen(false)}>
              Fechar ficha
            </Button>
          </div>
        </div>
      )}

      {masterOpen && isMaster && (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md">
          <MasterPanel table={table} dispatch={dispatch} onClose={() => setMasterOpen(false)} />
        </div>
      )}

      {table.combat && pendingPortal.current && table.combat.combatants.every((c) => c.side === "enemy" ? c.hp <= 0 : true) === false ? null : null}
      <CombatPortalHook table={table} pending={pendingPortal} dispatch={dispatch} />
    </div>
  );
}

function CombatPortalHook({
  table,
  pending,
  dispatch,
}: {
  table: TableState;
  pending: React.MutableRefObject<{ from: string; to: string } | null>;
  dispatch: (e: GameEvent) => void;
}) {
  useEffect(() => {
    if (table.combat || !pending.current) return;
    const last = table.log[table.log.length - 1]?.text ?? "";
    if (last.includes("Vitória")) {
      const p = pending.current;
      dispatch({ t: "unlock-portal", from: p.from, to: p.to });
      pending.current = null;
    } else if (last.includes("caiu") || last.includes("Fuga")) {
      pending.current = null;
    }
  }, [table.combat, table.log, dispatch, pending]);
  return null;
}

function SlotPicker({
  table,
  peerId,
  isMaster,
  onClaim,
  onMaster,
}: {
  table: TableState;
  peerId: string;
  isMaster: boolean;
  onClaim: (id: number) => void;
  onMaster: (id: string) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-faint">Escolha um lugar</p>
          <h1 className="mt-1 font-display text-3xl">Dez assentos</h1>
        </div>
        {isMaster && (
          <p className="text-xs text-muted">Você é o mestre desta mesa.</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {table.slots.map((s) => (
          <CharacterCard
            key={s.id}
            character={s.character}
            phase={s.character ? "after" : "before"}
            slotLabel={`Lugar ${s.id + 1}`}
            occupiedBy={s.occupantName || undefined}
            selected={s.occupantPeerId === peerId}
            onClick={() => {
              if (!s.occupantPeerId || s.occupantPeerId === peerId) onClaim(s.id);
            }}
          />
        ))}
      </div>
      {isMaster && (
        <div className="mt-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-faint">Passar o mestre</p>
          <div className="flex flex-wrap gap-2">
            {table.slots
              .filter((s) => s.occupantPeerId)
              .map((s) => (
                <Button key={s.id} size="sm" variant="secondary" onClick={() => onMaster(s.occupantPeerId!)}>
                  {s.occupantName || s.character?.name || `Lugar ${s.id + 1}`}
                </Button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SlotColumn({
  slots,
  selected,
  onPick,
}: {
  slots: TableState["slots"];
  selected: number | null;
  onPick: (id: number) => void;
}) {
  return (
    <div className="hidden flex-col gap-2 lg:flex">
      {slots.map((s) => (
        <CharacterCard
          key={s.id}
          character={s.character}
          phase={s.character ? "after" : "before"}
          slotLabel={`Lugar ${s.id + 1}`}
          occupiedBy={s.occupantName || undefined}
          selected={selected === s.id}
          compact
          onClick={() => onPick(s.id)}
        />
      ))}
    </div>
  );
}

function DungeonDock({
  table,
  onRoom,
  onLeave,
}: {
  table: TableState;
  onRoom: (id: number) => void;
  onLeave: () => void;
}) {
  const d = table.dungeon;
  if (!d) return null;
  const room = d.rooms[d.current];
  return (
    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1 rounded-md bg-surface/90 p-2 text-[11px]">
      <span className="px-2 py-1 text-muted">Sala {d.current} · {room?.kind}</span>
      {room?.links.map((id) => (
        <Button key={id} size="sm" variant="secondary" onClick={() => onRoom(id)}>
          Ir {id}
        </Button>
      ))}
      <Button size="sm" variant="ghost" onClick={onLeave}>
        Sair
      </Button>
    </div>
  );
}

function TouchPad({ keysRef }: { keysRef: React.MutableRefObject<Set<string>> }) {
  function hold(code: string, on: boolean) {
    if (on) keysRef.current.add(code);
    else keysRef.current.delete(code);
  }
  const cell = (label: string, code: string) => (
    <button
      type="button"
      className="size-11 rounded-sm bg-surface/80 text-xs text-fg shadow-[var(--shadow-border)]"
      onPointerDown={(e) => {
        e.preventDefault();
        hold(code, true);
      }}
      onPointerUp={() => hold(code, false)}
      onPointerCancel={() => hold(code, false)}
      onPointerLeave={() => hold(code, false)}
    >
      {label}
    </button>
  );
  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 grid grid-cols-3 gap-1 lg:hidden">
      <span />
      {cell("N", "KeyW")}
      <span />
      {cell("O", "KeyA")}
      {cell("S", "KeyS")}
      {cell("L", "KeyD")}
    </div>
  );
}
