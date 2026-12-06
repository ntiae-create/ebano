// Caos do Vazio — motor do jogo (estado puro, sem React).
// Portado do protótipo do Space rpg-de-cartas, com as mesmas regras:
// comprar 5 cartas por turno, 3 PA por turno, mão máxima de 10,
// Tenacidade com QUEBRA (+50% de dano, inimigo perde o turno),
// fraqueza elemental (+50%), Epifania ao quebrar, Ego Skill com EP,
// 1 carta nova de recompensa após cada vitória, 3 batalhas por corrida.
//
// Toda função recebe um estado e devolve um estado novo; nada aqui toca
// no DOM, em rede, em auth ou em banco de dados.

import {
  AP_PER_TURN,
  CARDS,
  CUSTOM_DRAW_PER_TURN,
  DRAW_PER_TURN,
  EGO_COST,
  EGO_COST_BUFFED,
  EGO_DMG,
  EGO_NAME,
  EGO_TEN,
  ENEMIES,
  EPIPHANIES,
  HAND_MAX,
  PLAYER_HP_MAX,
  REWARD_HEAL,
  REWARD_POOL,
  STARTER,
  type CardDef,
  type CardType,
  type EnemyDef,
  type EpiphanyDef,
  type EpiphanyId,
} from "./data";
import { affinityById, classById, raceById, type ClassBattleBonus } from "./catalog";
import {
  characterClassBonus,
  characterHpMax,
  characterRaceBonus,
  customCardDef,
  customDeckId,
  type GameCharacter,
} from "./characters";
import {
  ARENA_COLS,
  ARENA_ROWS,
  EGO_RANGE,
  ENEMY_ATK_RANGE,
  ENEMY_MOVE,
  ENEMY_START,
  FREE_MOVE,
  HERO_START,
  arenaById,
  arenaDistance,
  cardRange,
  stepToward,
  type ArenaPos,
} from "./arena";

export type Intent =
  | { kind: "atk"; dmg: number }
  | { kind: "guard" }
  | { kind: "buff" };

export interface EnemyState {
  defId: string;
  name: string;
  emoji: string;
  art: string;
  hp: number;
  hpMax: number;
  ten: number;
  tenMax: number;
  weak: string;
  atkMin: number;
  atkMax: number;
  boss: boolean;
  broken: boolean;
  burn: number;
  burnTurns: number;
  /** Nome do efeito que está queimando o inimigo (o da afinidade
   *  da carta que aplicou, ou "Queimadura" no baralho clássico). */
  burnName: string;
  intent: Intent;
  intentBuff: number;
}

export type Screen = "intro" | "battle" | "end";

export interface RunState {
  screen: Screen;
  stage: number;
  turn: number;
  hp: number;
  hpMax: number;
  ep: number;
  deckAll: string[];
  buffs: Record<EpiphanyId, number>;
  enemy: EnemyState | null;
  drawPile: string[];
  hand: string[];
  discard: string[];
  exhaust: string[];
  block: number;
  str: number;
  ap: number;
  apBonusNext: number;
  /** Quantas cartas comprar no começo de cada turno (5 clássico, 2 custom). */
  drawPerTurn: number;
  /** Nome do herói da corrida (Cavaleiro do Vazio ou personagem criado). */
  heroName: string;
  /** Ficha curta do herói (raça · classe · afinidade) ou "" no clássico. */
  heroTitle: string;
  /** Definições das cartas criadas do personagem (id do baralho → carta). */
  customCards: Record<string, CardDef>;
  /** Bônus inicial de batalha da classe do personagem (0 no clássico). */
  startBonus: ClassBattleBonus;
  /** Bônus inicial de batalha da raça do personagem (0 no clássico). */
  raceBonus: ClassBattleBonus;
  /** Id da arena escolhida para a corrida (lista do Platis). */
  arenaId: string;
  /** Posição do herói no grid 16×12 da arena. */
  heroPos: ArenaPos;
  /** Posição do inimigo no grid 16×12 da arena. */
  enemyPos: ArenaPos;
  /** Casas que o herói ainda pode andar de graça neste turno. */
  moveLeft: number;
  /** Se o movimento extra de 1 PA já foi usado neste turno. */
  extraMoveUsed: boolean;
  /** Registro da batalha (texto puro, mais recente primeiro, máx. 6). */
  log: string[];
  over: boolean;
  won: boolean;
  /** Epifanias à escolha (modal aberto) ou null. */
  epiphanyChoices: EpiphanyDef[] | null;
  /** Cartas de recompensa à escolha (modal aberto) ou null. */
  rewardChoices: string[] | null;
  /** Último dano exibido flutuando sobre o inimigo. */
  floatDmg: { text: string; key: number } | null;
  endText: string;
}

export function typeLabel(t: CardType): string {
  return t === "atk" ? "Ataque" : t === "skl" ? "Habilidade" : "Aprimoramento";
}

/** Resolve uma carta do baralho: clássica (CARDS) ou criada (customCards). */
export function resolveCard(s: RunState, id: string): CardDef | undefined {
  return CARDS[id] ?? s.customCards[id];
}

function noBonus(): ClassBattleBonus {
  return { str: 0, block: 0, ep: 0, draw: 0 };
}

export function egoCost(s: RunState): number {
  return s.buffs.ego > 0 ? EGO_COST_BUFFED : EGO_COST;
}

/** Distância em casas entre o herói e o inimigo no grid da arena. */
export function heroDistance(s: RunState): number {
  return arenaDistance(s.heroPos, s.enemyPos);
}

/** Por que uma carta não pode ser jogada agora ("" = pode jogar):
 *  falta PA ou fora de alcance (ATK 3 casas, debuff 5 casas). */
export function cardBlockReason(s: RunState, c: CardDef): string {
  if (c.cost > s.ap) return `falta PA — custa ${c.cost}`;
  const range = cardRange(c);
  if (range !== null && s.enemy) {
    const dist = heroDistance(s);
    if (dist > range) return `fora de alcance — ${dist} casas (alcance ${range})`;
  }
  return "";
}

/** Por que a Ego Skill não pode ser usada agora ("" = pode usar):
 *  falta EP ou fora de alcance (6 casas). */
export function egoBlockReason(s: RunState): string {
  if (s.ep < egoCost(s)) return `falta EP — precisa de ${egoCost(s)}`;
  if (s.enemy && heroDistance(s) > EGO_RANGE) {
    return `fora de alcance — ${heroDistance(s)} casas (alcance ${EGO_RANGE})`;
  }
  return "";
}

/** Move o herói para uma casa do grid: precisa estar dentro do grid,
 *  vazia (não é a casa do inimigo) e ao alcance do movimento que ainda
 *  resta neste turno. Cada casa andada gasta 1 do movimento grátis. */
export function moveHero(s: RunState, x: number, y: number): RunState {
  if (s.over || !s.enemy) return s;
  const dist = arenaDistance(s.heroPos, { x, y });
  if (dist === 0 || dist > s.moveLeft) return s;
  if (x < 0 || x >= ARENA_COLS || y < 0 || y >= ARENA_ROWS) return s;
  if (x === s.enemyPos.x && y === s.enemyPos.y) return s;
  const d = clone(s);
  d.heroPos = { x, y };
  d.moveLeft -= dist;
  pushLog(d, `Você se move ${dist} casa${dist > 1 ? "s" : ""} na arena.`);
  return d;
}

/** Movimento extra do turno: gasta 1 PA e dá mais 3 casas de movimento.
 *  Só 1 vez por turno. */
export function extraMove(s: RunState): RunState {
  if (s.over || !s.enemy) return s;
  if (s.extraMoveUsed || s.ap < 1) return s;
  const d = clone(s);
  d.ap -= 1;
  d.moveLeft = FREE_MOVE;
  d.extraMoveUsed = true;
  pushLog(d, "Você gasta 1 PA e ganha mais 3 casas de movimento.");
  return d;
}

function clone(s: RunState): RunState {
  // O estado é só dados simples, então a cópia via JSON é segura.
  return JSON.parse(JSON.stringify(s)) as RunState;
}

function shuffle<T>(a: T[]): T[] {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pushLog(d: RunState, msg: string): void {
  d.log.unshift(msg);
  while (d.log.length > 6) d.log.pop();
}

function gainEp(d: RunState, n: number): void {
  d.ep = Math.min(100, d.ep + n);
}

function emptyBuffs(): Record<EpiphanyId, number> {
  return { laminas: 0, couraca: 0, punho: 0, coracao: 0, fluxo: 0, ego: 0 };
}

/** Estado da tela inicial, antes de entrar na arena. */
export function initialState(): RunState {
  return {
    screen: "intro",
    stage: 0,
    turn: 0,
    hp: PLAYER_HP_MAX,
    hpMax: PLAYER_HP_MAX,
    ep: 0,
    deckAll: STARTER.slice(),
    buffs: emptyBuffs(),
    enemy: null,
    drawPile: [],
    hand: [],
    discard: [],
    exhaust: [],
    block: 0,
    str: 0,
    ap: 0,
    apBonusNext: 0,
    drawPerTurn: DRAW_PER_TURN,
    heroName: "Cavaleiro do Vazio",
    heroTitle: "",
    customCards: {},
    startBonus: noBonus(),
    raceBonus: noBonus(),
    arenaId: "basic",
    heroPos: { ...HERO_START },
    enemyPos: { ...ENEMY_START },
    moveLeft: FREE_MOVE,
    extraMoveUsed: false,
    log: [],
    over: false,
    won: false,
    epiphanyChoices: null,
    rewardChoices: null,
    floatDmg: null,
    endText: "",
  };
}

function makeEnemy(def: EnemyDef): EnemyState {
  return {
    defId: def.id,
    name: def.name,
    emoji: def.emoji,
    art: def.art,
    hp: def.hp,
    hpMax: def.hp,
    ten: def.ten,
    tenMax: def.ten,
    weak: def.weak,
    atkMin: def.atkMin,
    atkMax: def.atkMax,
    boss: Boolean(def.boss),
    broken: false,
    burn: 0,
    burnTurns: 0,
    burnName: "Queimadura",
    intent: { kind: "atk", dmg: def.atkMin },
    intentBuff: 0,
  };
}

function rollIntent(d: RunState): void {
  const e = d.enemy;
  if (!e) return;
  const r = Math.random();
  if (r < 0.62) {
    e.intent = {
      kind: "atk",
      dmg: randInt(e.atkMin, e.atkMax) + e.intentBuff,
    };
  } else if (r < 0.82) {
    e.intent = { kind: "guard" };
  } else {
    e.intent = { kind: "buff" };
  }
}

function drawCards(d: RunState, n: number): void {
  for (let i = 0; i < n; i++) {
    if (d.hand.length >= HAND_MAX) return;
    if (d.drawPile.length === 0) {
      if (d.discard.length === 0) return;
      d.drawPile = shuffle(d.discard);
      d.discard = [];
      pushLog(d, "O descarte foi embaralhado de volta.");
    }
    const card = d.drawPile.pop();
    if (card !== undefined) d.hand.push(card);
  }
}

function startTurn(d: RunState, first: boolean): void {
  d.turn += 1;
  d.ap = AP_PER_TURN + d.apBonusNext;
  d.apBonusNext = 0;
  // O escudo expira no começo do seu turno.
  d.block = 0;
  // O movimento grátis renova a cada turno (3 casas; o extra de 1 PA
  // também volta a ficar disponível).
  d.moveLeft = FREE_MOVE;
  d.extraMoveUsed = false;
  if (d.buffs.coracao > 0) gainEp(d, 6 * d.buffs.coracao);
  const drawN =
    d.drawPerTurn + (first ? d.buffs.fluxo + d.startBonus.draw + d.raceBonus.draw : 0);
  drawCards(d, drawN);
  if (d.turn > 1) pushLog(d, `Turno ${d.turn}: você compra cartas e recupera os PA.`);
}

function startBattle(d: RunState): void {
  const def = ENEMIES[d.stage];
  d.enemy = makeEnemy(def);
  d.drawPile = shuffle(d.deckAll);
  d.hand = [];
  d.discard = [];
  d.exhaust = [];
  d.block = 0;
  d.str = 0;
  d.apBonusNext = 0;
  d.turn = 0;
  d.epiphanyChoices = null;
  d.rewardChoices = null;
  // Posições no grid da arena: herói à esquerda, inimigo à direita.
  d.heroPos = { ...HERO_START };
  d.enemyPos = { ...ENEMY_START };
  d.moveLeft = FREE_MOVE;
  d.extraMoveUsed = false;
  rollIntent(d);
  d.screen = "battle";
  pushLog(
    d,
    `Um ${def.name} surge do Caos na ${arenaById(d.arenaId).name}. Fraqueza: ${def.weak}.`,
  );
  startTurn(d, true);
  // Bônus de classe no início da batalha — depois de começar o turno,
  // porque o escudo expira no começo do turno (startTurn zera o block).
  d.str += d.startBonus.str;
  d.block += d.startBonus.block;
  if (d.startBonus.str > 0) pushLog(d, `Bônus de classe: +${d.startBonus.str} de Força.`);
  if (d.startBonus.block > 0) pushLog(d, `Bônus de classe: +${d.startBonus.block} de Escudo.`);
  if (d.startBonus.ep > 0) {
    gainEp(d, d.startBonus.ep);
    pushLog(d, `Bônus de classe: +${d.startBonus.ep} de EP.`);
  }
  // Bônus de raça no início da batalha — mesmo motivo do de classe.
  d.str += d.raceBonus.str;
  d.block += d.raceBonus.block;
  if (d.raceBonus.str > 0) pushLog(d, `Bônus de raça: +${d.raceBonus.str} de Força.`);
  if (d.raceBonus.block > 0) pushLog(d, `Bônus de raça: +${d.raceBonus.block} de Escudo.`);
  if (d.raceBonus.ep > 0) {
    gainEp(d, d.raceBonus.ep);
    pushLog(d, `Bônus de raça: +${d.raceBonus.ep} de EP.`);
  }
}

/** Começa uma corrida nova do zero, na arena escolhida. */
export function newRun(arenaId = "basic"): RunState {
  const s = initialState();
  s.arenaId = arenaById(arenaId).id;
  s.deckAll = STARTER.slice();
  startBattle(s);
  return s;
}

/** Começa uma corrida com um personagem criado: baralho de até 7 cartas
 *  (as que ele criou) e compra de 2 por turno. Exige ao menos 1 carta. */
export function newCustomRun(char: GameCharacter, arenaId = "basic"): RunState | null {
  if (char.cards.length < 1) return null;
  const s = initialState();
  s.arenaId = arenaById(arenaId).id;
  s.heroName = char.name;
  const race = raceById(char.raceId);
  const cls = classById(char.classId);
  const aff = affinityById(char.affinityId);
  s.heroTitle = [race?.name, cls?.name, aff?.name].filter(Boolean).join(" · ");
  s.hpMax = characterHpMax(char);
  s.hp = s.hpMax;
  s.drawPerTurn = CUSTOM_DRAW_PER_TURN;
  s.startBonus = characterClassBonus(char);
  s.raceBonus = characterRaceBonus(char);
  s.customCards = {};
  s.deckAll = char.cards.map((c) => {
    const id = customDeckId(char.id, c);
    s.customCards[id] = customCardDef(c, char.affinityId);
    return id;
  });
  startBattle(s);
  return s;
}

function finishRun(d: RunState, won: boolean): void {
  d.over = true;
  d.won = won;
  d.screen = "end";
  d.endText = won
    ? `Você venceu as 3 batalhas com ${d.hp} de HP restante e um baralho de ${d.deckAll.length} cartas. ${d.heroName} segue de pé — pronto para quando este jogo se juntar ao Platis.`
    : `Você caiu na batalha ${d.stage + 1} contra ${d.enemy ? d.enemy.name : "o inimigo"}. Ajuste o baralho na próxima corrida: mais Escudo contra golpes pesados, mais Tenacidade para quebrar cedo.`;
}

function openReward(d: RunState): void {
  d.hp = Math.min(d.hpMax, d.hp + REWARD_HEAL);
  d.epiphanyChoices = null;
  d.rewardChoices = shuffle(REWARD_POOL).slice(0, 3);
}

/** true quando a batalha acabou (vitória da batalha, da corrida ou derrota). */
function checkWin(d: RunState): boolean {
  if (!d.enemy || d.enemy.hp > 0) return false;
  d.enemy.hp = 0;
  if (d.stage >= ENEMIES.length - 1) {
    finishRun(d, true);
  } else {
    openReward(d);
  }
  return true;
}

function damageEnemy(d: RunState, dmg: number, ten: number, sourceName: string): void {
  const e = d.enemy;
  if (!e) return;
  if (dmg > 0) {
    e.hp -= dmg;
    d.floatDmg = { text: `-${dmg}`, key: (d.floatDmg?.key ?? 0) + 1 };
    pushLog(
      d,
      `${sourceName} causa ${dmg} de dano${e.broken ? " (inimigo quebrado: +50%)" : ""}.`,
    );
  }
  if (ten > 0 && !e.broken) {
    e.ten -= ten;
    if (e.ten <= 0) {
      e.ten = 0;
      e.broken = true;
      gainEp(d, 12);
      pushLog(d, `QUEBRA! ${e.name} perde o próximo turno e sofre +50% de dano.`);
      d.epiphanyChoices = shuffle(EPIPHANIES.slice()).slice(0, 3);
    }
  }
}

/** Joga a carta da mão na posição idx. Fora de alcance não joga. */
export function playCard(s: RunState, idx: number): RunState {
  if (s.over || !s.enemy) return s;
  const id = s.hand[idx];
  const c: CardDef | undefined = resolveCard(s, id);
  if (!c || c.cost > s.ap) return s;
  if (cardBlockReason(s, c) !== "") return s;
  const d = clone(s);
  const enemy = d.enemy;
  if (!enemy) return s;

  d.ap -= c.cost;
  d.hand.splice(idx, 1);
  gainEp(d, 6);

  const bonusDmg = c.type === "atk" ? d.str + 2 * d.buffs.laminas : 0;
  const bonusTen = c.type === "atk" ? 4 * d.buffs.punho : 0;
  const weakHit = Boolean(c.elem) && c.elem === enemy.weak;

  if (c.dmg) {
    const hits = c.hits ?? 1;
    for (let h = 0; h < hits; h++) {
      let dmg = c.dmg + bonusDmg;
      let ten = (c.ten ?? 0) + bonusTen;
      if (weakHit) {
        dmg = Math.round(dmg * 1.5);
        ten = Math.round(ten * 1.5);
      }
      if (enemy.broken) dmg = Math.round(dmg * 1.5);
      damageEnemy(d, dmg, ten, c.name);
      if (enemy.hp <= 0) break;
    }
    if (hits > 1) pushLog(d, `${c.name} acerta ${hits} vezes.`);
    if (weakHit) pushLog(d, `${c.name} explora a fraqueza (${c.elem})!`);
  } else if (c.ten && !c.dmg) {
    let ten = c.ten + bonusTen;
    if (weakHit) ten = Math.round(ten * 1.5);
    damageEnemy(d, 0, ten, c.name);
  }
  if (c.block) {
    const b = c.block + 3 * d.buffs.couraca;
    d.block += b;
    pushLog(d, `${c.name}: +${b} de Escudo.`);
  }
  if (c.str) {
    d.str += c.str;
    pushLog(d, `${c.name}: +${c.str} de Força.`);
  }
  if (c.nextAp) {
    d.apBonusNext += c.nextAp;
    pushLog(d, `${c.name}: +1 PA no próximo turno.`);
  }
  if (c.heal) {
    d.hp = Math.min(d.hpMax, d.hp + c.heal);
    pushLog(d, `${c.name} cura ${c.heal} de HP.`);
  }
  if (c.ep) {
    gainEp(d, c.ep);
    pushLog(d, `${c.name}: +${c.ep} de EP.`);
  }
  if (c.burn) {
    enemy.burn = c.burn;
    enemy.burnTurns = 2;
    enemy.burnName = c.burnName ?? "Queimadura";
    pushLog(d, `${c.name} aplica ${enemy.burnName} ${c.burn} por 2 turnos.`);
  }
  if (c.draw) drawCards(d, c.draw);

  if (c.exhaust) d.exhaust.push(id);
  else d.discard.push(id);

  checkWin(d);
  return d;
}

/** Encerra o turno: Queimadura, ação do inimigo (ou turno perdido se quebrado) e novo turno. */
export function endTurn(s: RunState): RunState {
  if (s.over || !s.enemy) return s;
  const d = clone(s);
  const e = d.enemy;
  if (!e) return s;

  if (e.burnTurns > 0 && e.burn > 0) {
    e.hp -= e.burn;
    pushLog(d, `${e.burnName} causa ${e.burn} de dano em ${e.name}.`);
    e.burnTurns -= 1;
    if (e.burnTurns === 0) {
      e.burn = 0;
      e.burnName = "Queimadura";
    }
    if (checkWin(d)) return d;
  }

  if (e.broken) {
    pushLog(d, `${e.name} está QUEBRADO e perde o turno. A Tenacidade se restaura.`);
    e.broken = false;
    e.ten = e.tenMax;
  } else if (e.intent.kind === "atk") {
    // O inimigo anda até 2 casas em direção ao herói quando está fora
    // do alcance do ataque dele (3 casas), e só ataca se chegar perto.
    const dist = arenaDistance(d.enemyPos, d.heroPos);
    if (dist > ENEMY_ATK_RANGE) {
      d.enemyPos = stepToward(d.enemyPos, d.heroPos, ENEMY_MOVE);
      pushLog(d, `${e.name} se aproxima na arena.`);
    }
    if (arenaDistance(d.enemyPos, d.heroPos) <= ENEMY_ATK_RANGE) {
      const dmg = e.intent.dmg;
      const absorbed = Math.min(d.block, dmg);
      d.block -= absorbed;
      const real = dmg - absorbed;
      d.hp -= real;
      if (real > 0) gainEp(d, 10);
      pushLog(
        d,
        `${e.name} ataca por ${dmg}. Escudo absorve ${absorbed}; você sofre ${real} de dano.`,
      );
    } else {
      pushLog(d, `${e.name} está longe demais para atacar.`);
    }
  } else if (e.intent.kind === "guard") {
    e.ten = Math.min(e.tenMax + 10, e.ten + 8);
    pushLog(d, `${e.name} se protege e recupera 8 de Tenacidade.`);
  } else {
    e.intentBuff += 3;
    pushLog(d, `${e.name} canaliza o Caos: próximos ataques +3 de dano.`);
  }

  if (d.hp <= 0) {
    d.hp = 0;
    finishRun(d, false);
    return d;
  }
  rollIntent(d);
  startTurn(d, false);
  return d;
}

/** Libera a Ego Skill quando há EP suficiente e o inimigo está no
 *  alcance (6 casas). */
export function useEgo(s: RunState): RunState {
  if (s.over || !s.enemy || s.ep < egoCost(s)) return s;
  if (egoBlockReason(s) !== "") return s;
  const d = clone(s);
  d.ep -= egoCost(d);
  pushLog(d, `Ego Skill — ${EGO_NAME}!`);
  damageEnemy(d, EGO_DMG, EGO_TEN, EGO_NAME);
  checkWin(d);
  return d;
}

/** Escolhe uma Epifania após quebrar a Tenacidade. */
export function chooseEpiphany(s: RunState, id: EpiphanyId): RunState {
  if (!s.epiphanyChoices) return s;
  const d = clone(s);
  d.buffs[id] = (d.buffs[id] ?? 0) + 1;
  const ep = EPIPHANIES.find((x) => x.id === id);
  if (ep) pushLog(d, `Epifania escolhida: ${ep.name}.`);
  d.epiphanyChoices = null;
  return d;
}

/** Escolhe 1 carta de recompensa (ou null para pular) e avança para a próxima batalha. */
export function chooseReward(s: RunState, id: string | null): RunState {
  if (!s.rewardChoices) return s;
  const d = clone(s);
  if (id) {
    d.deckAll.push(id);
    const card = resolveCard(d, id);
    if (card) pushLog(d, `Nova carta no baralho: ${card.name}.`);
  }
  d.rewardChoices = null;
  d.stage += 1;
  startBattle(d);
  return d;
}
