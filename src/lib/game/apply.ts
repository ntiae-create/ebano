import { HUNGER_DRAIN_PER_SEC, MAX_BOSS_LEVEL, MAX_PLAYER_LEVEL, THIRST_DRAIN_PER_SEC } from "./constants";
import { CLASS_BY_ID } from "./classes";
import { CONTINENT_BY_ID } from "./continents";
import { AFFINITY_BY_ID } from "./affinities";
import { ITEM_BY_ID } from "./items";
import { RACE_BY_ID } from "./races";
import { BOSS_TEMPLATES } from "./bosses";
import { decodeFog, encodeFog, revealAround } from "./dungeon";
import {
  classStage,
  derived,
  newItem,
  raceStage,
  rollDamage,
  skillPower,
  uid,
  xpToNext,
} from "./formulas";
import { mulberry32 } from "./rng";
import type {
  Character,
  CombatState,
  Combatant,
  GameEvent,
  LogEntry,
  SkillDef,
  TableState,
} from "./types";

function pushLog(state: TableState, text: string): TableState {
  const entry: LogEntry = { id: uid("lg"), text, at: state.simTime };
  return { ...state, log: [...state.log.slice(-80), entry] };
}

function mapSlot(state: TableState, slotId: number, fn: (ch: Character) => Character): TableState {
  return {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slotId && s.character ? { ...s, character: fn(s.character) } : s,
    ),
  };
}

function gainXp(ch: Character, amount: number): Character {
  let next = { ...ch, xp: ch.xp + Math.round(amount * (1 + ch.raceStacks * 0.012)) };
  let guard = 0;
  while (next.level < MAX_PLAYER_LEVEL && next.xp >= xpToNext(next.level) && guard++ < 40) {
    next.xp -= xpToNext(next.level);
    next.level += 1;
    next.unspent += 5;
    next.raceStage = raceStage(next.level);
    next.classStage = classStage(next.level);
    const rank = 1 + Math.floor((next.level - 1) / 10);
    next.skillRanks = [rank, rank, rank];
    if (next.level % 10 === 0 && next.raceId === "quimera") {
      next.raceStacks = Math.min(12, next.raceStacks + 1);
    }
    if (RACE_BY_ID[next.raceId]?.passive.name === "Versátil" || next.raceId === "humano") {
      next.raceStacks = Math.min(10, next.raceStacks + 1);
    }
    if (next.raceId === "gigante") next.raceStacks = Math.min(8, next.raceStacks + 1);
    const der = derived(next);
    next.hpMax = der.hpMax;
    next.mpMax = der.mpMax;
    next.hp = der.hpMax;
    next.mp = Math.min(der.mpMax, next.mp + Math.floor(der.mpMax * 0.2));
  }
  return next;
}

function syncDerived(ch: Character): Character {
  const der = derived(ch);
  return {
    ...ch,
    hpMax: der.hpMax,
    mpMax: der.mpMax,
    hp: Math.min(ch.hp, der.hpMax),
    mp: Math.min(ch.mp, der.mpMax),
    raceStage: raceStage(ch.level),
    classStage: classStage(ch.level),
  };
}

function combatantFromChar(slotId: number, ch: Character): Combatant {
  const der = derived(ch);
  const cls = CLASS_BY_ID[ch.classId];
  const skills = (cls?.skills ?? []).map((s, i) => ({
    ...s,
    power: skillPower(s, ch.skillRanks[i] ?? 1),
  }));
  return {
    id: `slot:${slotId}`,
    name: ch.name,
    side: "party",
    slotId,
    hp: ch.hp,
    hpMax: ch.hpMax,
    mp: ch.mp,
    mpMax: ch.mpMax,
    level: ch.level,
    isBoss: false,
    atk: der.atk,
    mag: der.mag,
    def: der.def,
    skills,
    classStacks: ch.classStacks,
    affinityId: ch.affinityId,
    crestId: ch.crestId,
    raceId: ch.raceId,
    classId: ch.classId,
  };
}

export function makeMob(id: string, name: string, level: number, isBoss: boolean, affinityId = "terra"): Combatant {
  const hp = Math.floor((isBoss ? 70 : 28) * level + (isBoss ? 180 : 20));
  const atk = (isBoss ? 3.4 : 2.1) * level + 8;
  const mag = atk * 0.85;
  const def = (isBoss ? 2.1 : 1.1) * level + 4;
  const skills: SkillDef[] = [
    { id: `${id}-a`, name: "Golpe", kind: "phys", power: 1.1, cost: 0, desc: "Ataque simples." },
    { id: `${id}-b`, name: isBoss ? "Devastar" : "Investida", kind: "phys", power: isBoss ? 1.55 : 1.25, cost: 0, desc: "Golpe pesado." },
    { id: `${id}-c`, name: isBoss ? "Sopro" : "Marca", kind: "mag", power: isBoss ? 1.4 : 1.05, cost: 0, desc: "Afinidade." },
  ];
  return {
    id,
    name,
    side: "enemy",
    hp,
    hpMax: hp,
    mp: 40 + level,
    mpMax: 40 + level,
    level: Math.min(MAX_BOSS_LEVEL, Math.max(1, level)),
    isBoss,
    atk,
    mag,
    def,
    skills,
    classStacks: 0,
    affinityId,
  };
}

function applyTick(state: TableState, dt: number): TableState {
  const scaled = dt * state.timeScale;
  if (scaled <= 0) return { ...state, simTime: state.simTime + dt };
  let next: TableState = { ...state, simTime: state.simTime + scaled };
  next = {
    ...next,
    slots: next.slots.map((s) => {
      if (!s.character) return s;
      const race = RACE_BY_ID[s.character.raceId];
      const auto = s.character.raceId === "automato" ? 1 - s.character.raceStacks * 0.04 : 1;
      const hunger = Math.max(
        0,
        s.character.hunger - HUNGER_DRAIN_PER_SEC * scaled * (race?.hungerMult ?? 1) * auto,
      );
      const thirst = Math.max(
        0,
        s.character.thirst - THIRST_DRAIN_PER_SEC * scaled * (race?.thirstMult ?? 1) * auto,
      );
      let hp = s.character.hp;
      if (hunger <= 0 || thirst <= 0) {
        hp = Math.max(1, hp - s.character.hpMax * 0.004 * scaled);
      }
      return { ...s, character: syncDerived({ ...s.character, hunger, thirst, hp }) };
    }),
  };
  if (Math.floor(state.simTime / 180) !== Math.floor(next.simTime / 180) && next.bosses.filter((b) => b.alive).length < 3) {
    const tpl = BOSS_TEMPLATES[Math.floor(mulberry32(Math.floor(next.simTime))() * BOSS_TEMPLATES.length)]!;
    const cont = Object.keys(CONTINENT_BY_ID);
    const continentId = cont[Math.floor(mulberry32(Math.floor(next.simTime) + 9)() * cont.length)]!;
    const level = Math.min(MAX_BOSS_LEVEL, tpl.minLevel + Math.floor(next.simTime / 90));
    const hp = Math.floor(tpl.hpPer * level + 200);
    next = pushLog(
      {
        ...next,
        bosses: [
          ...next.bosses,
          {
            id: uid("boss"),
            templateId: tpl.id,
            name: tpl.name,
            level,
            hp,
            hpMax: hp,
            continentId,
            x: 12 + (Math.floor(next.simTime) % 24),
            y: 10 + (Math.floor(next.simTime / 3) % 24),
            alive: true,
          },
        ],
      },
      `${tpl.name} surgiu em ${CONTINENT_BY_ID[continentId]?.name ?? continentId} (nível ${level}).`,
    );
  }
  return next;
}

function applyCombatAct(state: TableState, actorId: string, skillIndex: number, targetId: string): TableState {
  if (!state.combat) return state;
  const combat: CombatState = {
    ...state.combat,
    combatants: state.combat.combatants.map((c) => ({ ...c })),
    log: state.combat.log.slice(),
  };
  const actor = combat.combatants.find((c) => c.id === actorId);
  const target = combat.combatants.find((c) => c.id === targetId);
  if (!actor || actor.hp <= 0) return advanceTurn({ ...state, combat });
  const skill = actor.skills[skillIndex] ?? actor.skills[0];
  if (!skill) return advanceTurn({ ...state, combat });
  const seed = Math.floor(state.simTime * 1000 + skillIndex * 17 + actor.hp);
  const rng = mulberry32(seed);
  const cls = actor.classId ? CLASS_BY_ID[actor.classId] : undefined;
  const aff = actor.affinityId ? AFFINITY_BY_ID[actor.affinityId] : undefined;
  let affinityBonus = aff ? 0.12 : 0;
  if (actor.crestId === "dragao") affinityBonus += 0.18;
  if (aff?.id === "caos") affinityBonus += 0.08 * (1 + actor.classStacks * 0.03);
  const stackBonus = (cls?.stack.per ?? 0.02) * actor.classStacks;
  let crestBonus = 0;
  if (actor.crestId === "leao") crestBonus += 0.06;
  if (actor.crestId === "lobo") {
    const allies = combat.combatants.filter((c) => c.side === actor.side && c.hp > 0).length;
    crestBonus += Math.min(5, allies) * 0.04;
  }
  const intended = target ?? actor;
  const healTarget =
    skill.kind === "heal"
      ? combat.combatants.find((c) => c.id === targetId && c.side === actor.side) ?? actor
      : intended;
  const roll = rollDamage({
    power: skill.power,
    atk: actor.atk,
    mag: actor.mag,
    kind: skill.kind,
    def: healTarget.def,
    crit: Math.min(40, actor.level * 0.15 + (actor.crestId === "aguia" ? 8 : 0)),
    stackBonus,
    affinityBonus,
    crestBonus,
    rng,
  });
  actor.classStacks = Math.min(cls?.stack.max ?? 10, actor.classStacks + (skill.stackGain ?? 1));
  actor.mp = Math.max(0, actor.mp - skill.cost);
  if (skill.kind === "heal") {
    healTarget.hp = Math.min(healTarget.hpMax, healTarget.hp + roll.amount);
    combat.log.push(`${actor.name} usa ${skill.name} e restaura ${roll.amount} de vida em ${healTarget.name}.`);
  } else if (skill.kind === "buff") {
    actor.def += Math.round(4 + actor.level * 0.2);
    combat.log.push(`${actor.name} usa ${skill.name}. A guarda sobe.`);
  } else {
    let dmg = roll.amount;
    if (actor.crestId === "serpente") dmg += Math.round(actor.level * 0.15);
    healTarget.hp = Math.max(0, healTarget.hp - dmg);
    const tag = roll.crit ? " crítico" : "";
    combat.log.push(
      `${actor.name} usa ${skill.name} em ${healTarget.name}: ${dmg}${tag} de dano${aff ? ` (${aff.verb})` : ""}.`,
    );
    if (actor.raceId === "vampiro" || actor.crestId === "serpente" || aff?.id === "trevas") {
      const steal = Math.round(dmg * (0.04 + actor.classStacks * 0.01));
      actor.hp = Math.min(actor.hpMax, actor.hp + steal);
    }
  }
  combat.log = combat.log.slice(-24);
  const next = syncCombatToSlots({ ...state, combat });
  const enemiesDead = combat.combatants.filter((c) => c.side === "enemy").every((c) => c.hp <= 0);
  const partyDead = combat.combatants.filter((c) => c.side === "party").every((c) => c.hp <= 0);
  if (enemiesDead) return finishCombat(next, "win");
  if (partyDead) return finishCombat(next, "wipe");
  return advanceTurn(next);
}

function syncCombatToSlots(state: TableState): TableState {
  if (!state.combat) return state;
  const slots = state.slots.map((s) => {
    const c = state.combat!.combatants.find((x) => x.slotId === s.id);
    if (!c || !s.character) return s;
    return { ...s, character: { ...s.character, hp: c.hp, mp: c.mp, classStacks: c.classStacks } };
  });
  const bosses = state.bosses.map((b) => {
    const c = state.combat!.combatants.find((x) => x.id === `boss:${b.id}`);
    if (!c) return b;
    return { ...b, hp: c.hp, alive: c.hp > 0 };
  });
  return { ...state, slots, bosses };
}

function advanceTurn(state: TableState): TableState {
  if (!state.combat) return state;
  const alive = state.combat.order.filter((id) => (state.combat!.combatants.find((c) => c.id === id)?.hp ?? 0) > 0);
  if (alive.length === 0) return state;
  const cur = state.combat.order[state.combat.turn];
  const idx = alive.indexOf(cur ?? "");
  const nextId = alive[(idx + 1) % alive.length] ?? alive[0]!;
  const turn = state.combat.order.indexOf(nextId);
  return { ...state, combat: { ...state.combat, turn: turn < 0 ? 0 : turn } };
}

function finishCombat(state: TableState, result: "win" | "flee" | "wipe"): TableState {
  let next = syncCombatToSlots(state);
  if (result === "win" && state.combat) {
    const xp = state.combat.combatants
      .filter((c) => c.side === "enemy")
      .reduce((s, c) => s + c.level * (c.isBoss ? 28 : 9), 0);
    next = {
      ...next,
      slots: next.slots.map((s) => {
        if (!s.character) return s;
        if (!state.combat!.combatants.some((c) => c.slotId === s.id)) return s;
        let ch = gainXp(s.character, xp);
        if (result === "win") ch = { ...ch, hunger: Math.max(0, ch.hunger - 4), thirst: Math.max(0, ch.thirst - 6) };
        return { ...s, character: syncDerived(ch) };
      }),
    };
    if (next.dungeon) {
      next = {
        ...next,
        dungeon: {
          ...next.dungeon,
          rooms: next.dungeon.rooms.map((r) =>
            r.id === next.dungeon!.current ? { ...r, cleared: true } : r,
          ),
        },
      };
    }
  }
  const msg =
    result === "win" ? "Combate encerrado. Vitória." : result === "wipe" ? "O grupo caiu." : "Fuga.";
  next = pushLog({ ...next, combat: null }, msg);
  return next;
}

function useItem(state: TableState, slotId: number, uidItem: string): TableState {
  return mapSlot(state, slotId, (ch) => {
    const inst = ch.inventory.find((i) => i.uid === uidItem);
    if (!inst) return ch;
    const def = ITEM_BY_ID[inst.defId];
    if (!def || def.kind === "equip" || def.kind === "treasure") return ch;
    const hp = Math.min(ch.hpMax, ch.hp + (def.hp ?? 0));
    const hunger = Math.min(100, ch.hunger + (def.hunger ?? 0));
    const thirst = Math.min(100, ch.thirst + (def.thirst ?? 0));
    const mp = def.id === "elixir" ? Math.min(ch.mpMax, ch.mp + 30) : ch.mp;
    let raceStacks = ch.raceStacks;
    if (ch.raceId === "homunculo") raceStacks = Math.min(8, raceStacks + 1);
    if (ch.raceId === "sereiano" && (def.thirst ?? 0) > 0) raceStacks = Math.min(10, raceStacks + 1);
    return {
      ...ch,
      hp,
      hunger,
      thirst,
      mp,
      raceStacks,
      inventory: ch.inventory.filter((i) => i.uid !== uidItem),
    };
  });
}

export function applyEvent(state: TableState, ev: GameEvent): TableState {
  switch (ev.t) {
    case "replace":
      return ev.state;
    case "claim-slot": {
      const taken = state.slots.find((s) => s.id === ev.slotId);
      if (!taken || taken.occupantPeerId) return state;
      return {
        ...state,
        slots: state.slots.map((s) =>
          s.id === ev.slotId ? { ...s, occupantPeerId: ev.peerId, occupantName: ev.name } : s,
        ),
      };
    }
    case "leave-slot":
      return {
        ...state,
        slots: state.slots.map((s) =>
          s.id === ev.slotId ? { ...s, occupantPeerId: null, occupantName: "", character: null } : s,
        ),
      };
    case "set-master":
      return pushLog({ ...state, masterPeerId: ev.peerId }, "O mestre da mesa mudou.");
    case "create-char":
      return {
        ...state,
        slots: state.slots.map((s) => (s.id === ev.slotId ? { ...s, character: syncDerived(ev.character) } : s)),
        log: [...state.log, { id: uid("lg"), text: `${ev.character.name} sentou-se à mesa.`, at: state.simTime }],
      };
    case "patch-char":
      return mapSlot(state, ev.slotId, (ch) => syncDerived({ ...ch, ...ev.patch, attr: ev.patch.attr ?? ch.attr }));
    case "move":
      return mapSlot(state, ev.slotId, (ch) => {
        const bits = decodeFog(ch.fog[ch.continentId]);
        revealAround(bits, ev.x, ev.y, 3);
        let raceStacks = ch.raceStacks;
        const before = ch.fog[ch.continentId] ?? "";
        const after = encodeFog(bits);
        if (after !== before && (ch.raceId === "elfo" || ch.raceId === "umbral")) {
          raceStacks = Math.min(12, raceStacks + 1);
        }
        return { ...ch, x: ev.x, y: ev.y, facing: ev.facing, fog: { ...ch.fog, [ch.continentId]: after }, raceStacks };
      });
    case "enter-continent":
      return mapSlot(state, ev.slotId, (ch) => {
        const bits = decodeFog(ch.fog[ev.continentId]);
        revealAround(bits, ev.x, ev.y, 4);
        return {
          ...ch,
          continentId: ev.continentId,
          x: ev.x,
          y: ev.y,
          fog: { ...ch.fog, [ev.continentId]: encodeFog(bits) },
        };
      });
    case "reveal":
      return mapSlot(state, ev.slotId, (ch) => ({ ...ch, fog: { ...ch.fog, [ev.continentId]: ev.bits } }));
    case "start-combat":
      return pushLog({ ...state, combat: ev.combat }, "Combate iniciado.");
    case "combat-act":
      return applyCombatAct(state, ev.actorId, ev.skillIndex, ev.targetId);
    case "end-combat":
      return finishCombat(state, ev.result);
    case "patch-combatant": {
      if (!state.combat) return state;
      return {
        ...state,
        combat: {
          ...state.combat,
          combatants: state.combat.combatants.map((c) => (c.id === ev.id ? { ...c, ...ev.patch } : c)),
        },
      };
    }
    case "enter-dungeon":
      return pushLog({ ...state, dungeon: ev.dungeon }, `Masmorra aberta. Semente ${ev.dungeon.seed}.`);
    case "dungeon-room": {
      if (!state.dungeon) return state;
      const room = state.dungeon.rooms.find((r) => r.id === ev.roomId);
      if (!room) return state;
      const visited = state.dungeon.visited.includes(ev.roomId)
        ? state.dungeon.visited
        : [...state.dungeon.visited, ev.roomId];
      return { ...state, dungeon: { ...state.dungeon, current: ev.roomId, visited } };
    }
    case "leave-dungeon":
      return { ...state, dungeon: null };
    case "tick":
      return applyTick(state, ev.dt);
    case "spawn-boss":
      return pushLog(
        { ...state, bosses: [...state.bosses, ev.boss] },
        `${ev.boss.name} (nv. ${ev.boss.level}) foi colocado na mesa.`,
      );
    case "patch-boss":
      return {
        ...state,
        bosses: state.bosses.map((b) => (b.id === ev.id ? { ...b, ...ev.patch } : b)),
      };
    case "open-treasure": {
      const tr = state.treasures.find((t) => t.id === ev.id);
      if (!tr || tr.opened) return state;
      let next = {
        ...state,
        treasures: state.treasures.map((t) => (t.id === ev.id ? { ...t, opened: true } : t)),
      };
      next = mapSlot(next, ev.slotId, (ch) => {
        const inv = [...ch.inventory, ...tr.loot.map(newItem)].slice(0, 24);
        const raceStacks = ch.raceId === "goblin" ? Math.min(10, ch.raceStacks + 1) : ch.raceStacks;
        return { ...ch, inventory: inv, raceStacks };
      });
      return pushLog(next, `Tesouro aberto. ${tr.loot.length} itens.`);
    }
    case "unlock-portal":
      return {
        ...state,
        portals: state.portals.map((p) =>
          p.from === ev.from && p.to === ev.to ? { ...p, unlocked: true, guardianAlive: false } : p,
        ),
      };
    case "found-guild": {
      const g = { id: uid("g"), name: ev.name, founderSlot: ev.slotId, members: [ev.slotId] };
      return mapSlot({ ...state, guilds: [...state.guilds, g] }, ev.slotId, (ch) => ({ ...ch, guildId: g.id }));
    }
    case "join-guild":
      return {
        ...state,
        guilds: state.guilds.map((g) =>
          g.id === ev.guildId && !g.members.includes(ev.slotId) ? { ...g, members: [...g.members, ev.slotId] } : g,
        ),
        slots: state.slots.map((s) =>
          s.id === ev.slotId && s.character ? { ...s, character: { ...s.character, guildId: ev.guildId } } : s,
        ),
      };
    case "use-item":
      return useItem(state, ev.slotId, ev.uid);
    case "equip":
      return mapSlot(state, ev.slotId, (ch) => {
        const inst = ch.inventory.find((i) => i.uid === ev.uid);
        const def = inst ? ITEM_BY_ID[inst.defId] : null;
        if (!inst || !def?.slot) return ch;
        const prev = ch.equipped[def.slot];
        const inventory = ch.inventory.filter((i) => i.uid !== ev.uid);
        if (prev) inventory.push(prev);
        return syncDerived({ ...ch, inventory, equipped: { ...ch.equipped, [def.slot]: inst } });
      });
    case "unequip":
      return mapSlot(state, ev.slotId, (ch) => {
        const prev = ch.equipped[ev.slot];
        if (!prev) return ch;
        return syncDerived({
          ...ch,
          equipped: { ...ch.equipped, [ev.slot]: null },
          inventory: [...ch.inventory, prev],
        });
      });
    case "give-item":
      return mapSlot(state, ev.slotId, (ch) => ({
        ...ch,
        inventory: [...ch.inventory, newItem(ev.defId)].slice(0, 24),
      }));
    case "grant-xp":
      return mapSlot(state, ev.slotId, (ch) => syncDerived(gainXp(ch, ev.amount)));
    case "set-time":
      return { ...state, timeScale: ev.scale };
    case "chat":
      return {
        ...state,
        chat: [...state.chat.slice(-60), { id: uid("c"), name: ev.name, text: ev.text, at: Date.now() }],
      };
    case "log":
      return pushLog(state, ev.text);
    default:
      return state;
  }
}

export { combatantFromChar, gainXp, syncDerived };
