export type AttrKey = "str" | "dex" | "con" | "int" | "wis" | "cha";

export type Attributes = Record<AttrKey, number>;

export type EquipSlot = "weapon" | "armor" | "boots" | "relic";

export type SkillKind = "phys" | "mag" | "heal" | "buff";

export type Role = "tank" | "dps" | "support" | "control";

export type ItemRarity = "comum" | "raro" | "epico" | "lendario";

export type TileKind =
  | "water"
  | "sand"
  | "grass"
  | "forest"
  | "rock"
  | "snow"
  | "ash"
  | "campus"
  | "void";

export interface SkillDef {
  id: string;
  name: string;
  kind: SkillKind;
  power: number;
  cost: number;
  desc: string;
  stackGain?: number;
}

export interface RaceDef {
  id: string;
  name: string;
  lore: string;
  bonuses: Attributes;
  hp: number;
  mp: number;
  hungerMult: number;
  thirstMult: number;
  passive: { name: string; desc: string; max: number };
  evolutions: [string, string];
}

export interface ClassDef {
  id: string;
  name: string;
  role: Role;
  lore: string;
  bonuses: Attributes;
  stack: { name: string; desc: string; max: number; per: number };
  evolutions: [string, string];
  skills: [SkillDef, SkillDef, SkillDef];
}

export interface AffinityDef {
  id: string;
  name: string;
  desc: string;
  verb: string;
}

export interface CrestDef {
  id: string;
  name: string;
  ability: string;
  desc: string;
  bonus: Partial<Attributes> & { atk?: number; def?: number; crit?: number };
}

export interface ContinentDef {
  id: string;
  name: string;
  lore: string;
  biome: TileKind;
  levelMin: number;
  levelMax: number;
  wx: number;
  wy: number;
  rx: number;
  ry: number;
  academy?: boolean;
  guilds?: boolean;
  portals: string[];
  guardian: { name: string; level: number };
  zones: string[];
}

export interface ItemDef {
  id: string;
  name: string;
  slot?: EquipSlot;
  kind: "equip" | "food" | "drink" | "treasure" | "misc";
  rarity: ItemRarity;
  desc: string;
  atk?: number;
  def?: number;
  mag?: number;
  hp?: number;
  hunger?: number;
  thirst?: number;
  reqLevel?: number;
}

export interface ItemInstance {
  uid: string;
  defId: string;
}

export interface Character {
  name: string;
  portrait: string | null;
  raceId: string;
  classId: string;
  affinityId: string;
  crestId: string;
  raceStage: 0 | 1 | 2;
  classStage: 0 | 1 | 2;
  level: number;
  xp: number;
  attr: Attributes;
  unspent: number;
  hp: number;
  hpMax: number;
  mp: number;
  mpMax: number;
  hunger: number;
  thirst: number;
  classStacks: number;
  raceStacks: number;
  equipped: Record<EquipSlot, ItemInstance | null>;
  inventory: ItemInstance[];
  continentId: string;
  x: number;
  y: number;
  facing: number;
  fog: Record<string, string>;
  guildId: string | null;
  skillRanks: [number, number, number];
}

export interface SlotState {
  id: number;
  occupantPeerId: string | null;
  occupantName: string;
  character: Character | null;
}

export interface Combatant {
  id: string;
  name: string;
  side: "party" | "enemy";
  slotId?: number;
  hp: number;
  hpMax: number;
  mp: number;
  mpMax: number;
  level: number;
  isBoss: boolean;
  atk: number;
  mag: number;
  def: number;
  skills: SkillDef[];
  classStacks: number;
  affinityId?: string;
  crestId?: string;
  raceId?: string;
  classId?: string;
}

export interface CombatState {
  id: string;
  turn: number;
  order: string[];
  combatants: Combatant[];
  log: string[];
  continentId: string;
}

export interface DungeonRoom {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "start" | "combat" | "treasure" | "npc" | "boss" | "shrine" | "empty";
  cleared: boolean;
  links: number[];
}

export interface DungeonState {
  seed: string;
  continentId: string;
  rooms: DungeonRoom[];
  current: number;
  visited: number[];
}

export interface WorldBoss {
  id: string;
  templateId: string;
  name: string;
  level: number;
  hp: number;
  hpMax: number;
  continentId: string;
  x: number;
  y: number;
  alive: boolean;
}

export interface WorldNpc {
  id: string;
  name: string;
  title: string;
  continentId: string;
  x: number;
  y: number;
  line: string;
  shop?: string[];
}

export interface WorldTreasure {
  id: string;
  continentId: string;
  x: number;
  y: number;
  opened: boolean;
  loot: string[];
}

export interface PortalState {
  from: string;
  to: string;
  x: number;
  y: number;
  unlocked: boolean;
  guardianAlive: boolean;
  guardianName: string;
  guardianLevel: number;
}

export interface Guild {
  id: string;
  name: string;
  founderSlot: number;
  members: number[];
}

export interface ChatMsg {
  id: string;
  name: string;
  text: string;
  at: number;
}

export interface LogEntry {
  id: string;
  text: string;
  at: number;
}

export interface TableState {
  version: number;
  code: string;
  masterPeerId: string;
  simTime: number;
  timeScale: number;
  slots: SlotState[];
  combat: CombatState | null;
  dungeon: DungeonState | null;
  bosses: WorldBoss[];
  npcs: WorldNpc[];
  treasures: WorldTreasure[];
  portals: PortalState[];
  guilds: Guild[];
  chat: ChatMsg[];
  log: LogEntry[];
}

export type GameEvent =
  | { t: "claim-slot"; peerId: string; name: string; slotId: number }
  | { t: "leave-slot"; slotId: number }
  | { t: "set-master"; peerId: string }
  | { t: "create-char"; slotId: number; character: Character }
  | { t: "patch-char"; slotId: number; patch: Partial<Character> }
  | { t: "move"; slotId: number; x: number; y: number; facing: number }
  | { t: "enter-continent"; slotId: number; continentId: string; x: number; y: number }
  | { t: "reveal"; slotId: number; continentId: string; bits: string }
  | { t: "start-combat"; combat: CombatState }
  | { t: "combat-act"; actorId: string; skillIndex: number; targetId: string }
  | { t: "end-combat"; result: "win" | "flee" | "wipe" }
  | { t: "patch-combatant"; id: string; patch: Partial<Combatant> }
  | { t: "enter-dungeon"; dungeon: DungeonState }
  | { t: "dungeon-room"; roomId: number }
  | { t: "leave-dungeon" }
  | { t: "tick"; dt: number }
  | { t: "spawn-boss"; boss: WorldBoss }
  | { t: "patch-boss"; id: string; patch: Partial<WorldBoss> }
  | { t: "open-treasure"; id: string; slotId: number }
  | { t: "unlock-portal"; from: string; to: string }
  | { t: "found-guild"; name: string; slotId: number }
  | { t: "join-guild"; guildId: string; slotId: number }
  | { t: "use-item"; slotId: number; uid: string }
  | { t: "equip"; slotId: number; uid: string }
  | { t: "unequip"; slotId: number; slot: EquipSlot }
  | { t: "give-item"; slotId: number; defId: string }
  | { t: "grant-xp"; slotId: number; amount: number }
  | { t: "set-time"; scale: number }
  | { t: "chat"; name: string; text: string }
  | { t: "log"; text: string }
  | { t: "replace"; state: TableState };
