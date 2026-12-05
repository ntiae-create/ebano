// Caos do Vazio — presets de raça+classe.
//
// 8 presets, 2 por tier (Rare, Legendary, Extreme, Extra), com raça,
// classe e afinidade do catálogo do Platis e um baralho preset de 7 cartas.
// As cartas usam SÓ os tipos e efeitos que já existem no jogo de cartas
// criadas (ver characters.ts / customCardDef): ATK 7/3 (1 PA) ou 13/6
// (2 PA); buff +2/+4 de Força; debuff Queimadura 3/5 por 2 turnos;
// heal 8/14 de HP; defesa 8/15 de Escudo; compra 1 carta (0 PA) ou
// 2 cartas (1 PA). Só os nomes e temas das cartas mudam por preset —
// nenhum número novo e nenhum efeito por afinidade/tipo (trabalho futuro,
// por decisão do Jota). A afinidade do preset continua definindo o
// elemento das cartas de ATK, como na criação manual.

import type { AffinityId, Tier } from "./catalog";
import type { CustomCard, CustomCardKind } from "./characters";

export interface PresetCard {
  name: string;
  kind: CustomCardKind;
  /** Custo em PA: 0 (só compra), 1 ou 2. */
  cost: number;
}

export interface Preset {
  id: string;
  name: string;
  tier: Tier;
  raceId: string;
  classId: string;
  affinityId: AffinityId;
  /** Descrição de 1 linha do tema do preset. */
  desc: string;
  /** Baralho preset: sempre 7 cartas. */
  cards: PresetCard[];
}

/** Tiers que têm presets, na ordem em que aparecem na Tela 1. */
export const PRESET_TIERS: { tier: Tier; label: string }[] = [
  { tier: "rare", label: "Rare" },
  { tier: "legendary", label: "Legendary" },
  { tier: "extreme", label: "Extreme" },
  { tier: "extra", label: "Extra" },
];

export const PRESETS: Preset[] = [
  {
    id: "pacto-infernal",
    name: "Pacto Infernal",
    tier: "rare",
    raceId: "demonio",
    classId: "bruxo",
    affinityId: "fogo",
    desc: "Um bruxo que vendeu a alma: fogo do pacto em cada carta.",
    cards: [
      { name: "Chama do Pacto", kind: "atk", cost: 1 },
      { name: "Labareda Profana", kind: "atk", cost: 2 },
      { name: "Selo Infernal", kind: "debuff", cost: 1 },
      { name: "Oferta de Sangue", kind: "buff", cost: 1 },
      { name: "Fúria do Pacto", kind: "buff", cost: 2 },
      { name: "Cinzas do Contrato", kind: "debuff", cost: 2 },
      { name: "Reerguer das Brasas", kind: "heal", cost: 2 },
    ],
  },
  {
    id: "julgamento-sagrado",
    name: "Julgamento Sagrado",
    tier: "rare",
    raceId: "divino",
    classId: "paladino",
    affinityId: "luz",
    desc: "A luz julga os ímpios e protege os justos.",
    cards: [
      { name: "Lâmina da Aurora", kind: "atk", cost: 1 },
      { name: "Julgamento Divino", kind: "atk", cost: 2 },
      { name: "Bênção da Luz", kind: "heal", cost: 1 },
      { name: "Égide Sagrada", kind: "defesa", cost: 1 },
      { name: "Muralha da Fé", kind: "defesa", cost: 2 },
      { name: "Fervor Sagrado", kind: "buff", cost: 1 },
      { name: "Luz Restauradora", kind: "heal", cost: 2 },
    ],
  },
  {
    id: "morte-draconica",
    name: "Morte Dracônica",
    tier: "legendary",
    raceId: "dragonoide",
    classId: "ceifador",
    affinityId: "trevas",
    desc: "Cada golpe marca a presa; na quinta marca, o Efeito da Morte.",
    cards: [
      { name: "Garra Dracônica", kind: "atk", cost: 1 },
      { name: "Foice do Fim", kind: "atk", cost: 2 },
      { name: "Marca Dracônica", kind: "debuff", cost: 1 },
      { name: "Efeito da Morte", kind: "atk", cost: 2 },
      { name: "Fúria do Dragão", kind: "buff", cost: 2 },
      { name: "Sombra da Ceifa", kind: "debuff", cost: 2 },
      { name: "Colheita Sombria", kind: "heal", cost: 1 },
    ],
  },
  {
    id: "marcas-do-vazio",
    name: "Marcas do Vazio",
    tier: "legendary",
    raceId: "umbral",
    classId: "assassino",
    affinityId: "magico",
    desc: "Três marcas e o alvo some na escuridão.",
    cards: [
      { name: "Lâmina Umbral", kind: "atk", cost: 1 },
      { name: "Golpe do Vazio", kind: "atk", cost: 2 },
      { name: "Marca Umbral", kind: "debuff", cost: 1 },
      { name: "Véu das Sombras", kind: "defesa", cost: 1 },
      { name: "Passo do Vazio", kind: "compra", cost: 0 },
      { name: "Ponto Fraco", kind: "buff", cost: 1 },
      { name: "Emboscada Silenciosa", kind: "atk", cost: 1 },
    ],
  },
  {
    id: "sangue-e-morte",
    name: "Sangue e Morte",
    tier: "extreme",
    raceId: "vampiro",
    classId: "necromante",
    affinityId: "trevas",
    desc: "Cada gota derramada volta como vida.",
    cards: [
      { name: "Mordida Carmesim", kind: "atk", cost: 1 },
      { name: "Fome de Sangue", kind: "heal", cost: 1 },
      { name: "Servo da Morte", kind: "atk", cost: 2 },
      { name: "Roubo de Vida", kind: "heal", cost: 2 },
      { name: "Névoa Sangrenta", kind: "debuff", cost: 2 },
      { name: "Sede Eterna", kind: "buff", cost: 1 },
      { name: "Exército de Almas", kind: "defesa", cost: 2 },
    ],
  },
  {
    id: "frenesi-da-natureza",
    name: "Frenesi da Natureza",
    tier: "extreme",
    raceId: "fae",
    classId: "druida",
    affinityId: "vento",
    desc: "O vento uiva, a floresta responde.",
    cards: [
      { name: "Vendaval Selvagem", kind: "atk", cost: 1 },
      { name: "Fúria da Floresta", kind: "atk", cost: 2 },
      { name: "Espinhos Vivos", kind: "debuff", cost: 1 },
      { name: "Frenesi Maluco", kind: "buff", cost: 2 },
      { name: "Comunhão Natural", kind: "heal", cost: 1 },
      { name: "Dança do Vento", kind: "compra", cost: 1 },
      { name: "Casca de Carvalho", kind: "defesa", cost: 1 },
    ],
  },
  {
    id: "ilusoes",
    name: "Ilusões",
    tier: "extra",
    raceId: "kitsune",
    classId: "ilusionista",
    affinityId: "magico",
    desc: "Nada do que você vê é real — nem o golpe.",
    cards: [
      { name: "Carta do Além", kind: "atk", cost: 1 },
      { name: "Ilusão Cortante", kind: "atk", cost: 2 },
      { name: "Espelho Falso", kind: "defesa", cost: 1 },
      { name: "Inversão Sensorial", kind: "debuff", cost: 2 },
      { name: "Nove Caudas", kind: "buff", cost: 1 },
      { name: "Truque da Raposa", kind: "compra", cost: 0 },
      { name: "Labirinto de Espelhos", kind: "defesa", cost: 2 },
    ],
  },
  {
    id: "assimilacao",
    name: "Assimilação",
    tier: "extra",
    raceId: "doppelganger",
    classId: "mestre-de-marionetes",
    affinityId: "fisico",
    desc: "O boneco copia tudo — até você.",
    cards: [
      { name: "Fio do Destino", kind: "atk", cost: 1 },
      { name: "Marionete Sombria", kind: "atk", cost: 2 },
      { name: "Assimilação", kind: "debuff", cost: 1 },
      { name: "Cópia Perfeita", kind: "buff", cost: 1 },
      { name: "Fantoches Gêmeos", kind: "compra", cost: 1 },
      { name: "Fios de Aço", kind: "defesa", cost: 2 },
      { name: "Último Ato", kind: "heal", cost: 2 },
    ],
  },
];

export function presetById(id: string | undefined): Preset | undefined {
  if (!id) return undefined;
  return PRESETS.find((p) => p.id === id);
}

/** As 7 cartas do preset como cartas criadas (ids p0..p6, estáveis). */
export function presetCards(preset: Preset): CustomCard[] {
  return preset.cards.map((c, i) => ({
    id: `p${i}`,
    name: c.name,
    kind: c.kind,
    cost: c.cost,
  }));
}
