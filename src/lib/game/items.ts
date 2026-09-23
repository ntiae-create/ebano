import type { ItemDef } from "./types";

export const ITEMS: ItemDef[] = [
  { id: "adaga-iniciante", name: "Adaga de Início", slot: "weapon", kind: "equip", rarity: "comum", desc: "Gume curto, honesto.", atk: 6, reqLevel: 1 },
  { id: "espada-iniciante", name: "Espada Curta", slot: "weapon", kind: "equip", rarity: "comum", desc: "Ferro de vila.", atk: 8, reqLevel: 1 },
  { id: "cajado-iniciante", name: "Cajado de Freixo", slot: "weapon", kind: "equip", rarity: "comum", desc: "Ainda cheira a seiva.", mag: 8, atk: 2, reqLevel: 1 },
  { id: "arco-iniciante", name: "Arco Simples", slot: "weapon", kind: "equip", rarity: "comum", desc: "Corda que ainda canta.", atk: 7, reqLevel: 1 },
  { id: "maça-iniciante", name: "Maça de Carvalho", slot: "weapon", kind: "equip", rarity: "comum", desc: "Pesa mais do que parece.", atk: 9, reqLevel: 1 },
  { id: "tunica", name: "Túnica Remendada", slot: "armor", kind: "equip", rarity: "comum", desc: "Cobre o necessário.", def: 4, hp: 6 },
  { id: "couro", name: "Gibão de Couro", slot: "armor", kind: "equip", rarity: "comum", desc: "Cheira a oficina.", def: 7, hp: 8 },
  { id: "malha", name: "Cota de Malha", slot: "armor", kind: "equip", rarity: "raro", desc: "Elos honestos.", def: 14, hp: 16, reqLevel: 8 },
  { id: "botas-lona", name: "Botas de Lona", slot: "boots", kind: "equip", rarity: "comum", desc: "Andam. É o que pedem.", def: 2 },
  { id: "botas-couro", name: "Botas de Trilha", slot: "boots", kind: "equip", rarity: "raro", desc: "Não reclamam de lama.", def: 5, reqLevel: 6 },
  { id: "reliquia-seixo", name: "Seixo de Foco", slot: "relic", kind: "equip", rarity: "comum", desc: "Cabe no bolso, cabe na cabeça.", mag: 5 },
  { id: "reliquia-sinete", name: "Sinete da Mesa", slot: "relic", kind: "equip", rarity: "raro", desc: "Um voto pequeno, mas firme.", mag: 8, def: 3, reqLevel: 10 },
  { id: "lamina-lua", name: "Lâmina da Lua Oca", slot: "weapon", kind: "equip", rarity: "epico", desc: "O gume não reflete — absorve.", atk: 28, mag: 12, reqLevel: 40 },
  { id: "armadura-reitor", name: "Sobretudo do Reitor", slot: "armor", kind: "equip", rarity: "epico", desc: "Tecido de Lúmen, gola de lei.", def: 32, hp: 40, mag: 8, reqLevel: 40 },
  { id: "botas-portal", name: "Botas de Umbral", slot: "boots", kind: "equip", rarity: "epico", desc: "O próximo passo às vezes chega antes.", def: 12, reqLevel: 35 },
  { id: "olho-corvo", name: "Olho de Corvo", slot: "relic", kind: "equip", rarity: "lendario", desc: "Vê tesouros através da névoa.", mag: 22, reqLevel: 50 },
  { id: "espada-ebano", name: "Gume de Ébano", slot: "weapon", kind: "equip", rarity: "lendario", desc: "Madeira que corta ferro.", atk: 48, mag: 12, reqLevel: 80 },
  { id: "pao", name: "Pão de Valdara", kind: "food", rarity: "comum", desc: "Crosta honesta.", hunger: 28, hp: 8 },
  { id: "carne", name: "Carne Assada", kind: "food", rarity: "comum", desc: "Ainda quente se você acreditar.", hunger: 45, hp: 14 },
  { id: "racao", name: "Ração de Guilda", kind: "food", rarity: "raro", desc: "Salgada, completa, sem poesia.", hunger: 55, thirst: 15, hp: 10 },
  { id: "agua", name: "Cantil", kind: "drink", rarity: "comum", desc: "Água que já viu estrada.", thirst: 35 },
  { id: "vinho", name: "Vinho de Solstício", kind: "drink", rarity: "raro", desc: "Doce demais para o combate, perfeito depois.", thirst: 30, hunger: 8, hp: 12 },
  { id: "fonte", name: "Frasco da Fonte de Lúmen", kind: "drink", rarity: "epico", desc: "A academia engarrafa clareza.", thirst: 60, hp: 24 },
  { id: "gema", name: "Gema Bruta", kind: "treasure", rarity: "raro", desc: "Pesa mais que o preço.", mag: 0 },
  { id: "moeda-antiga", name: "Moeda da Coroa Oca", kind: "treasure", rarity: "epico", desc: "Não compra pão. Compra conversa.", mag: 0 },
  { id: "semente", name: "Semente do Jardim Morto", kind: "treasure", rarity: "lendario", desc: "Floresce para trás se plantada.", mag: 0 },
  { id: "kit-cura", name: "Kit de Campo", kind: "misc", rarity: "comum", desc: "Ataduras e orgulho ferido.", hp: 22 },
  { id: "elixir", name: "Elixir Menor", kind: "misc", rarity: "raro", desc: "Mana em vidro.", mag: 0 },
];

export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<string, ItemDef>;

export const STARTER_BY_ROLE: Record<string, { weapon: string; armor: string; boots: string; relic: string }> = {
  tank: { weapon: "maça-iniciante", armor: "couro", boots: "botas-lona", relic: "reliquia-seixo" },
  dps: { weapon: "espada-iniciante", armor: "couro", boots: "botas-lona", relic: "reliquia-seixo" },
  support: { weapon: "cajado-iniciante", armor: "tunica", boots: "botas-lona", relic: "reliquia-seixo" },
  control: { weapon: "cajado-iniciante", armor: "tunica", boots: "botas-lona", relic: "reliquia-seixo" },
};

export const LOOT_POOL = [
  "pao",
  "carne",
  "agua",
  "vinho",
  "kit-cura",
  "gema",
  "malha",
  "botas-couro",
  "reliquia-sinete",
  "racao",
  "elixir",
  "lamina-lua",
  "olho-corvo",
  "moeda-antiga",
];
