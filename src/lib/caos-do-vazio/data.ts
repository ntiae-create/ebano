// Caos do Vazio — dados do jogo (cartas, inimigos, epifanias).
// Portado do protótipo do Space rpg-de-cartas, sem nenhuma alteração de
// números ou regras: os valores abaixo são os mesmos do protótipo.

export type CardType = "atk" | "skl" | "upg";

export interface CardDef {
  /** O id da carta é a chave do registro CARDS, não um campo. */
  name: string;
  type: CardType;
  cost: number;
  elem: string;
  desc: string;
  /** Dano direto ao HP do inimigo. */
  dmg?: number;
  /** Dano à Tenacidade do inimigo. */
  ten?: number;
  /** Quantas vezes o dano se repete. */
  hits?: number;
  /** Escudo ganho. */
  block?: number;
  /** Força ganha nesta batalha. */
  str?: number;
  /** Cartas compradas. */
  draw?: number;
  /** EP ganho. */
  ep?: number;
  /** HP curado. */
  heal?: number;
  /** Queimadura aplicada por 2 turnos. */
  burn?: number;
  /** Nome do efeito aplicado com a Queimadura (ex.: o efeito da
   *  afinidade). O motor mostra este nome no lugar de "Queimadura". */
  burnName?: string;
  /** PA extra no próximo turno. */
  nextAp?: number;
  /** Sai do combate após o uso (vai para o Exílio). */
  exhaust?: boolean;
}

export const CARDS: Record<string, CardDef> = {
  golpe_brasa: {
    name: "Golpe de Brasa", type: "atk", cost: 1, elem: "Brasa",
    desc: "Causa 6 de dano e 4 de Tenacidade.", dmg: 6, ten: 4,
  },
  corte_aco: {
    name: "Corte de Aço", type: "atk", cost: 1, elem: "Aço",
    desc: "Causa 7 de dano e 3 de Tenacidade.", dmg: 7, ten: 3,
  },
  guarda: {
    name: "Guarda Firme", type: "skl", cost: 1, elem: "—",
    desc: "Ganha 8 de Escudo.", block: 8,
  },
  investida: {
    name: "Investida Brutal", type: "atk", cost: 2, elem: "Aço",
    desc: "Causa 13 de dano e 6 de Tenacidade.", dmg: 13, ten: 6,
  },
  chama_interior: {
    name: "Chama Interior", type: "upg", cost: 0, elem: "Brasa",
    desc: "Aprimoramento: +2 de Força nesta batalha. Exila.", str: 2, exhaust: true,
  },
  passo: {
    name: "Passo Sombrio", type: "skl", cost: 1, elem: "Vazio",
    desc: "Compra 2 cartas.", draw: 2,
  },
  explosao_vazio: {
    name: "Explosão de Vazio", type: "atk", cost: 2, elem: "Vazio",
    desc: "Causa 10 de dano e 10 de Tenacidade.", dmg: 10, ten: 10,
  },
  meditacao: {
    name: "Meditação", type: "skl", cost: 0, elem: "—",
    desc: "Ganha 18 de EP. Exila.", ep: 18, exhaust: true,
  },
  lamina_dupla: {
    name: "Lâmina Dupla", type: "atk", cost: 1, elem: "Aço",
    desc: "Causa 4 de dano, 2 vezes. 3 de Tenacidade por golpe.",
    dmg: 4, ten: 3, hits: 2,
  },
  escudo_espelho: {
    name: "Escudo Espelhado", type: "skl", cost: 1, elem: "—",
    desc: "Ganha 6 de Escudo e compra 1 carta.", block: 6, draw: 1,
  },
  furia: {
    name: "Fúria Contida", type: "upg", cost: 0, elem: "—",
    desc: "Aprimoramento: +1 PA no próximo turno. Exila.", nextAp: 1, exhaust: true,
  },
  dreno: {
    name: "Dreno do Vazio", type: "atk", cost: 2, elem: "Vazio",
    desc: "Causa 9 de dano, 5 de Tenacidade e cura 4 de HP.",
    dmg: 9, ten: 5, heal: 4,
  },
  quebra_muralha: {
    name: "Quebra-Muralhas", type: "atk", cost: 1, elem: "Aço",
    desc: "Causa 3 de dano e 14 de Tenacidade.", dmg: 3, ten: 14,
  },
  brasa_viva: {
    name: "Brasa Viva", type: "atk", cost: 1, elem: "Brasa",
    desc: "Causa 5 de dano e aplica Queimadura 3 por 2 turnos.",
    dmg: 5, ten: 2, burn: 3,
  },
  concentracao: {
    name: "Concentração", type: "skl", cost: 0, elem: "—",
    desc: "Compra 1 carta e ganha 10 de EP. Exila.", draw: 1, ep: 10, exhaust: true,
  },
  cataclismo: {
    name: "Cataclismo", type: "atk", cost: 3, elem: "Brasa",
    desc: "Causa 21 de dano e 10 de Tenacidade.", dmg: 21, ten: 10,
  },
  barreira: {
    name: "Barreira Arcana", type: "skl", cost: 2, elem: "—",
    desc: "Ganha 17 de Escudo.", block: 17,
  },
  golpe_preciso: {
    name: "Golpe Preciso", type: "atk", cost: 0, elem: "Aço",
    desc: "Causa 3 de dano e compra 1 carta.", dmg: 3, ten: 2, draw: 1,
  },
};

// Baralho inicial: 12 cartas.
export const STARTER: string[] = [
  "golpe_brasa", "golpe_brasa", "golpe_brasa",
  "corte_aco", "corte_aco",
  "guarda", "guarda",
  "investida", "chama_interior", "passo", "explosao_vazio", "meditacao",
];

// Cartas que podem aparecer como recompensa após cada vitória.
export const REWARD_POOL: string[] = [
  "lamina_dupla", "escudo_espelho", "furia", "dreno", "quebra_muralha",
  "brasa_viva", "concentracao", "cataclismo", "barreira", "golpe_preciso",
];

export interface EnemyDef {
  id: string;
  name: string;
  /** Emoji usado no lugar da arte original (webp, binária, não portada). */
  emoji: string;
  /** Sufixo da classe CSS do fundo do painel do inimigo. */
  art: string;
  desc: string;
  hp: number;
  ten: number;
  weak: string;
  atkMin: number;
  atkMax: number;
  boss?: boolean;
}

// Corrida roguelike de 3 batalhas, na ordem.
export const ENEMIES: EnemyDef[] = [
  {
    id: "eco", name: "Eco Oco", emoji: "👻", art: "eco",
    desc: "Um espectro de armadura vazia.",
    hp: 62, ten: 30, weak: "Brasa", atkMin: 8, atkMax: 11,
  },
  {
    id: "oraculo", name: "Oráculo do Vazio", emoji: "🔮", art: "oraculo",
    desc: "Vê seus movimentos antes de você.",
    hp: 86, ten: 38, weak: "Aço", atkMin: 9, atkMax: 13,
  },
  {
    id: "devorador", name: "Devorador de Brasas", emoji: "🐉", art: "devorador",
    desc: "120 de HP e golpes que derrubam muralhas.",
    hp: 122, ten: 52, weak: "Vazio", atkMin: 12, atkMax: 17, boss: true,
  },
];

export type EpiphanyId =
  | "laminas"
  | "couraca"
  | "punho"
  | "coracao"
  | "fluxo"
  | "ego";

export interface EpiphanyDef {
  id: EpiphanyId;
  name: string;
  desc: string;
}

// Aprimoramentos permanentes da corrida, ganhos ao quebrar a Tenacidade.
export const EPIPHANIES: EpiphanyDef[] = [
  { id: "laminas", name: "Lâminas Afiadas", desc: "+2 de dano em todas as cartas de Ataque." },
  { id: "couraca", name: "Couraça Viva", desc: "+3 de Escudo em cartas de Habilidade que dão Escudo." },
  { id: "punho", name: "Punho Quebrador", desc: "+4 de dano de Tenacidade em cartas de Ataque." },
  { id: "coracao", name: "Coração de Brasa", desc: "+6 de EP no começo de cada turno." },
  { id: "fluxo", name: "Fluxo Veloz", desc: "Compra +1 carta no começo de cada batalha." },
  { id: "ego", name: "Ego Desperto", desc: "A Ego Skill passa a custar 60 EP." },
];

export const EGO_NAME = "Ruptura do Amanhecer";
export const EGO_DMG = 26;
export const EGO_TEN = 20;
export const EGO_COST = 80;
export const EGO_COST_BUFFED = 60;
export const EGO_EP_MAX = 100;

export const PLAYER_HP_MAX = 72;
export const AP_PER_TURN = 3;
export const DRAW_PER_TURN = 5;
/** Compra por turno de um personagem criado (baralho de até 7 cartas). */
export const CUSTOM_DRAW_PER_TURN = 2;
export const HAND_MAX = 10;
export const REWARD_HEAL = 12;
