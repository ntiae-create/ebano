import { SLOT_COUNT } from "./constants";
import { CONTINENTS, START_CONTINENT } from "./continents";
import { generateDungeon } from "./dungeon";
import { pick, randInt, rngFrom } from "./rng";
import { LOOT_POOL } from "./items";
import { MOB_NAMES } from "./bosses";
import type { PortalState, TableState, WorldNpc, WorldTreasure } from "./types";

export function makeCode(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return s;
}

export function emptyTable(code: string, masterPeerId: string): TableState {
  return {
    version: 1,
    code,
    masterPeerId,
    simTime: 0,
    timeScale: 1,
    slots: Array.from({ length: SLOT_COUNT }, (_, i) => ({
      id: i,
      occupantPeerId: null,
      occupantName: "",
      character: null,
    })),
    combat: null,
    dungeon: null,
    bosses: [],
    npcs: seedNpcs(code),
    treasures: seedTreasures(code),
    portals: seedPortals(),
    guilds: [],
    chat: [],
    log: [{ id: "l0", text: "A mesa foi aberta. Dez lugares, uma tela, um mestre.", at: 0 }],
  };
}

function seedPortals(): PortalState[] {
  const out: PortalState[] = [];
  for (const c of CONTINENTS) {
    c.portals.forEach((to, i) => {
      out.push({
        from: c.id,
        to,
        x: 8 + ((i * 13) % 32),
        y: 8 + ((i * 17) % 28),
        unlocked: c.id === START_CONTINENT && to === "lumen",
        guardianAlive: !(c.id === START_CONTINENT && to === "lumen"),
        guardianName: c.guardian.name,
        guardianLevel: c.guardian.level,
      });
    });
  }
  return out;
}

function seedNpcs(code: string): WorldNpc[] {
  const rng = rngFrom(code, 0x4e0c);
  const list: WorldNpc[] = [
    {
      id: "npc-mestre-armas",
      name: "Ilda",
      title: "Mestre de Armas",
      continentId: "valdara",
      x: 22,
      y: 28,
      line: "O dummy ao norte aguenta. O portal a leste, nem tanto.",
      shop: ["pao", "agua", "kit-cura", "espada-iniciante"],
    },
    {
      id: "npc-cartografo",
      name: "Quill",
      title: "Cartógrafo",
      continentId: "valdara",
      x: 27,
      y: 32,
      line: "A névoa só cede a quem anda. Eu só desenho o que você pisou.",
    },
    {
      id: "npc-reitora",
      name: "Arquivista Sera",
      title: "Bibliotheca",
      continentId: "lumen",
      x: 24,
      y: 20,
      line: "Guildas registram-se na ala oeste. A Torre não recebe visita sem prova.",
      shop: ["fonte", "elixir", "reliquia-sinete", "racao"],
    },
    {
      id: "npc-guilda",
      name: "Mestre de Registro",
      title: "Ala das Guildas",
      continentId: "lumen",
      x: 18,
      y: 24,
      line: "Um nome, um selo, uma dívida. Funde a guilda na mesa.",
    },
    {
      id: "npc-portal",
      name: "Guarda-pórtico",
      title: "Jardim dos Portais",
      continentId: "lumen",
      x: 30,
      y: 22,
      line: "Cada arco tem dono. Derrote o guardião ou peça ao mestre.",
    },
  ];
  const extras = [
    ["Thorn", "Caçador", "myrk", "A floresta cobra nomes. Não diga o seu inteiro."],
    ["Vell", "Estalajadeira", "solsticio", "O dia aqui não acaba. Coma mesmo assim."],
    ["Rook", "Contrabandista", "umbral", "Eu vendo caminhos. Você paga em silêncio."],
    ["Ash", "Forjador", "cinzas", "O ferro aqui já chega quente."],
    ["Nim", "Navegadora", "thalassia", "A maré muda as ruas. Eu mudo com ela."],
  ] as const;
  for (const [name, title, continentId, line] of extras) {
    list.push({
      id: `npc-${name.toLowerCase()}`,
      name,
      title,
      continentId,
      x: randInt(rng, 10, 38),
      y: randInt(rng, 10, 38),
      line,
      shop: rng() > 0.5 ? ["pao", "agua", pick(rng, LOOT_POOL)] : undefined,
    });
  }
  return list;
}

function seedTreasures(code: string): WorldTreasure[] {
  const rng = rngFrom(code, 0x7ea5);
  const out: WorldTreasure[] = [];
  for (const c of CONTINENTS) {
    const n = c.academy ? 4 : 2;
    for (let i = 0; i < n; i++) {
      out.push({
        id: `tr-${c.id}-${i}`,
        continentId: c.id,
        x: randInt(rng, 8, 40),
        y: randInt(rng, 8, 40),
        opened: false,
        loot: [pick(rng, LOOT_POOL), pick(rng, LOOT_POOL)],
      });
    }
  }
  return out;
}

export function dungeonAt(code: string, continentId: string, index = 0) {
  return generateDungeon(`${code}-${continentId}-${index}`, continentId);
}

export function randomMobName(seed: string) {
  return pick(rngFrom(seed, 0x90b), MOB_NAMES);
}
