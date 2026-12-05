// Caos do Vazio — gerador de presets por modelo.
//
// Modelo decidido pelo Jota: preset gerado =
//   classe (efeito) + raça (status) + afinidade (efeitos em 3 estágios).
// Para qualquer combinação raça+classe+afinidade o jogo gera o baralho
// preset na hora — são 25×43×8 combinações, então presets fixos um por
// um não acabariam nunca (os 8 feitos à mão continuam como destaques).
//
// As 3 tabelas, com a fonte de cada uma:
//
// - Classe → efeito: cada uma das 43 classes do catálogo do Platis
//   (catalog.ts) tem um perfil de baralho, escolhido pelo atributo
//   principal e pela passiva dela, com 1 linha de justificativa.
//   O perfil só muda a mistura e os nomes das 7 cartas — os números
//   são sempre os templates que já existem (ver characters.ts /
//   customCardDef): ATK 7/3 (1 PA) ou 13/6 (2 PA); buff +2/+4 de
//   Força; debuff 3/5 por 2 turnos; heal 8/14 de HP; defesa 8/15 de
//   Escudo; compra 1 carta (0 PA) ou 2 (1 PA).
// - Raça → status: cada uma das 25 raças dá um bônus de status,
//   derivado da passiva dela. O bônus usa só os tipos que já existem
//   no jogo (Força, Escudo, EP, carta extra no 1º turno, HP máximo)
//   e entra no início da batalha / no HP máximo, como o bônus de
//   classe. As passivas continuam sendo só texto na ficha.
// - Afinidade → efeitos em 3 estágios: a tabela única aprovada pelo
//   Jota (AFFINITY_EFFECTS em catalog.ts). Cartas de debuff do baralho
//   gerado aplicam o efeito da afinidade no lugar da Queimadura
//   genérica — 1 PA = 1º estágio, 2 PA = 2º estágio — e o 3º estágio
//   aparece na ficha como efeito auge. As cartas de ATK mantêm o
//   elemento da afinidade, como já era.

import {
  AFFINITY_EFFECTS,
  affinityById,
  classById,
  raceById,
  type AffinityId,
  type ClassBattleBonus,
} from "./catalog";
import type { CustomCard, CustomCardKind } from "./characters";

// ---------------------------------------------------------------------------
// Perfis de baralho (mistura das 7 cartas, por classe)
// ---------------------------------------------------------------------------

export interface ProfileSlot {
  kind: CustomCardKind;
  /** Custo em PA: 0 (só compra), 1 ou 2. */
  cost: number;
}

export interface DeckProfile {
  id: string;
  name: string;
  /** Descrição curta do estilo do baralho. */
  desc: string;
  /** Sempre 7 posições. */
  slots: ProfileSlot[];
}

function slots(spec: [CustomCardKind, number][]): ProfileSlot[] {
  return spec.map(([kind, cost]) => ({ kind, cost }));
}

/** Os 14 perfis de baralho. Cada um soma 7 cartas. */
export const DECK_PROFILES: Record<string, DeckProfile> = {
  assalto: {
    id: "assalto",
    name: "Assalto",
    desc: "Ataque rápido e direto.",
    slots: slots([
      ["atk", 1], ["atk", 1], ["atk", 2], ["atk", 1],
      ["buff", 1], ["debuff", 1], ["compra", 0],
    ]),
  },
  furia: {
    id: "furia",
    name: "Fúria",
    desc: "Cinco ataques: dano acima de tudo.",
    slots: slots([
      ["atk", 1], ["atk", 1], ["atk", 2], ["atk", 1], ["atk", 2],
      ["buff", 2], ["heal", 1],
    ]),
  },
  equilibrio: {
    id: "equilibrio",
    name: "Equilíbrio",
    desc: "Um pouco de tudo, sem fraqueza óbvia.",
    slots: slots([
      ["atk", 1], ["atk", 1], ["atk", 2],
      ["buff", 1], ["debuff", 1], ["heal", 1], ["defesa", 1],
    ]),
  },
  muralha: {
    id: "muralha",
    name: "Muralha",
    desc: "Escudo e sobrevivência em primeiro lugar.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["defesa", 1], ["defesa", 2],
      ["buff", 1], ["heal", 1], ["compra", 1],
    ]),
  },
  arcano: {
    id: "arcano",
    name: "Arcano",
    desc: "Rajadas mágicas em série.",
    slots: slots([
      ["atk", 1], ["atk", 1], ["atk", 2], ["atk", 2],
      ["buff", 1], ["compra", 0], ["debuff", 1],
    ]),
  },
  misterio: {
    id: "misterio",
    name: "Mistério",
    desc: "Compra e versatilidade para achar a resposta.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["compra", 0], ["compra", 1],
      ["debuff", 1], ["buff", 1], ["heal", 1],
    ]),
  },
  vento: {
    id: "vento",
    name: "Vento",
    desc: "Velocidade: compra rápido e bate rápido.",
    slots: slots([
      ["atk", 1], ["atk", 1], ["atk", 2],
      ["compra", 0], ["compra", 1],
      ["buff", 1], ["debuff", 1],
    ]),
  },
  veneno: {
    id: "veneno",
    name: "Veneno",
    desc: "Debuffs em série até o inimigo cair.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["debuff", 1], ["debuff", 1], ["debuff", 2],
      ["heal", 1], ["compra", 0],
    ]),
  },
  cura: {
    id: "cura",
    name: "Cura",
    desc: "O curandeiro da corrida: vida em primeiro lugar.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["heal", 1], ["heal", 1], ["heal", 2],
      ["buff", 1], ["defesa", 1],
    ]),
  },
  sinfonia: {
    id: "sinfonia",
    name: "Sinfonia",
    desc: "Buffs em série para a corrida inteira.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["buff", 1], ["buff", 1], ["buff", 2],
      ["heal", 1], ["defesa", 1],
    ]),
  },
  vigia: {
    id: "vigia",
    name: "Vigia",
    desc: "Controle e previsão: vê o inimigo antes dele agir.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["debuff", 1], ["debuff", 2],
      ["compra", 0], ["compra", 1], ["defesa", 1],
    ]),
  },
  guardiao: {
    id: "guardiao",
    name: "Guardião",
    desc: "Dano com escudo: aguenta e devolve.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["defesa", 1], ["defesa", 2],
      ["heal", 1], ["heal", 2], ["buff", 1],
    ]),
  },
  pacto: {
    id: "pacto",
    name: "Pacto",
    desc: "Dano e maldição: poder com preço.",
    slots: slots([
      ["atk", 1], ["atk", 2], ["atk", 1],
      ["debuff", 1], ["debuff", 2],
      ["buff", 1], ["heal", 1],
    ]),
  },
  domador: {
    id: "domador",
    name: "Domador",
    desc: "Vínculos e proteção: o time inteiro joga junto.",
    slots: slots([
      ["atk", 1], ["atk", 2],
      ["buff", 1], ["buff", 2],
      ["defesa", 1], ["heal", 1], ["compra", 1],
    ]),
  },
};

// ---------------------------------------------------------------------------
// Classe → perfil de efeitos (43 classes)
// ---------------------------------------------------------------------------

export interface ClassProfileEntry {
  /** Id do perfil em DECK_PROFILES. */
  profile: string;
  /** Palavra-tema da classe, usada nos nomes das cartas geradas. */
  tema: string;
  /** Justificativa em 1 linha (atributo principal + passiva). */
  why: string;
}

/** Uma entrada por classe do catálogo — sem ela o gerador não gera. */
export const CLASS_PROFILES: Record<string, ClassProfileEntry> = {
  "assassino": { profile: "assalto", tema: "Sombra", why: "AGI e Ponto Fraco: ataques rápidos pelas costas." },
  "berserk": { profile: "furia", tema: "Fúria", why: "ATK e Fúria Crescente: quanto menos HP, mais dano." },
  "guerreiro": { profile: "equilibrio", tema: "Postura", why: "ATK e Postura de Combate: um baralho equilibrado." },
  "tank": { profile: "muralha", tema: "Muralha", why: "DEF e Muralha: escudo e sobrevivência." },
  "feiticeiro": { profile: "arcano", tema: "Mana", why: "ATK MGC e Magic Booster: rajadas mágicas." },
  "mago": { profile: "misterio", tema: "Arcano", why: "INT e Octagrama Arcano: compra e versatilidade." },
  "bufao": { profile: "vento", tema: "Louco", why: "AGI e Carta do Louco: ciclar rápido para empilhar." },
  "alquimista": { profile: "veneno", tema: "Veneno", why: "INT e Preparação Alquímica: veneno em série." },
  "arqueiro": { profile: "assalto", tema: "Mira", why: "AGI e Concentração Absoluta: ataques precisos." },
  "lanceiro": { profile: "assalto", tema: "Lança", why: "ATK e Domínio da Lança: ataques constantes." },
  "cacador": { profile: "assalto", tema: "Caça", why: "ATK e Marca do Caçador: dano concentrado no alvo." },
  "clerigo": { profile: "cura", tema: "Bênção", why: "RES e Bênção Sagrada: o curandeiro da corrida." },
  "necromante": { profile: "veneno", tema: "Morte", why: "ATK MGC e Servos da Morte: maldições em série." },
  "ceifador": { profile: "furia", tema: "Ceifa", why: "ATK e Colheita Sombria: golpes que colhem." },
  "monge": { profile: "equilibrio", tema: "Disciplina", why: "AGI e Disciplina Corporal: equilíbrio e constância." },
  "bardo": { profile: "sinfonia", tema: "Sinfonia", why: "INT e Sinfonia de Almanaque: buffs para a corrida." },
  "invocador": { profile: "misterio", tema: "Invocação", why: "INT e Vínculo de Invocação: compra e versatilidade." },
  "oraculo": { profile: "vigia", tema: "Presságio", why: "INT e Presságio: controle e previsão." },
  "druida": { profile: "cura", tema: "Natureza", why: "RES e Comunhão Natural: cura e proteção." },
  "artifice": { profile: "equilibrio", tema: "Engenhoca", why: "INT e Mestre das Criações: um pouco de tudo." },
  "duelista": { profile: "assalto", tema: "Duelo", why: "ATK e Domínio do Duelo: ataques diretos." },
  "buffer-healer": { profile: "cura", tema: "Vitalidade", why: "RES e Ressonância Vital: cura e buff." },
  "paladino": { profile: "guardiao", tema: "Juramento", why: "RES e Juramento Sagrado: escudo e cura." },
  "bruxo": { profile: "pacto", tema: "Pacto", why: "ATK MGC e Pacto Profano: dano e maldição." },
  "ronin": { profile: "assalto", tema: "Caminho", why: "ATK e Caminho do Ronin: um golpe, um corte." },
  "espadachim": { profile: "assalto", tema: "Silêncio", why: "ATK e Espadachim Silencioso: lâmina crescente." },
  "xama": { profile: "domador", tema: "Espíritos", why: "INT e Pacto dos Espíritos: buffs e proteção." },
  "runomante": { profile: "veneno", tema: "Runas", why: "INT e Runa Primordial: maldições em série." },
  "dancarino-de-laminas": { profile: "vento", tema: "Dança", why: "AGI e Dança da Morte: movimento e compra." },
  "cryomante": { profile: "veneno", tema: "Gelo", why: "ATK MGC e Coração Glacial: debuffs que congelam." },
  "batedor": { profile: "assalto", tema: "Predador", why: "AGI e Olhos do Predador: ataques certeiros." },
  "gladiador": { profile: "guardiao", tema: "Arena", why: "ATK e Arena Sangrenta: dano com escudo." },
  "cavaleiro": { profile: "muralha", tema: "Investida", why: "DEF e Investida Montada: escudo com ataque." },
  "cavaleiro-celeste": { profile: "vento", tema: "Ascensão", why: "AGI e Ascensão Celestial: ataques aéreos." },
  "elementalista": { profile: "misterio", tema: "Elementos", why: "ATK MGC e Convergência Elemental: versatilidade." },
  "anatomista": { profile: "assalto", tema: "Anatomia", why: "INT e Anatomia Perfeita: ataques no ponto vital." },
  "domador": { profile: "domador", tema: "Laço", why: "INT e Laço Bestial: buffs e proteção." },
  "pugilista": { profile: "furia", tema: "Punhos", why: "ATK e Punhos de Ferro: socos em série." },
  "cronomante": { profile: "vigia", tema: "Tempo", why: "INT e Distorção Temporal: controle e compra." },
  "alquimista-sombrio": { profile: "pacto", tema: "Transmutação", why: "ATK MGC e Transmutação Profana: dano e maldição." },
  "mestre-de-marionetes": { profile: "veneno", tema: "Fios", why: "INT e Fios do Destino: controle do alvo." },
  "armadilheiro": { profile: "veneno", tema: "Armadilhas", why: "AGI e Armadilha Mortal: debuffs preparados." },
  "ilusionista": { profile: "vigia", tema: "Ilusão", why: "INT e Inversão Sensorial: controle e compra." },
};

// ---------------------------------------------------------------------------
// Raça → status (25 raças)
// ---------------------------------------------------------------------------

export interface RaceStatus {
  /** +Força no início de cada batalha. */
  str: number;
  /** +Escudo no início de cada batalha. */
  block: number;
  /** +EP no início de cada batalha. */
  ep: number;
  /** +cartas no 1º turno de cada batalha. */
  draw: number;
  /** +HP máximo (soma com o bônus do tier da raça). */
  hp: number;
  /** Justificativa em 1 linha (passiva da raça). */
  why: string;
}

function raceStatus(
  bonus: Partial<Omit<RaceStatus, "why">>,
  why: string,
): RaceStatus {
  return {
    str: bonus.str ?? 0,
    block: bonus.block ?? 0,
    ep: bonus.ep ?? 0,
    draw: bonus.draw ?? 0,
    hp: bonus.hp ?? 0,
    why,
  };
}

/** Uma entrada por raça do catálogo — sem ela o gerador não gera. */
export const RACE_STATUS: Record<string, RaceStatus> = {
  "humano": raceStatus({ ep: 6 }, "Adaptatividade: flexibilidade vira EP."),
  "meio-elfo": raceStatus({ str: 1 }, "Atordoamento Élfico: golpes que atordoam."),
  "elfo": raceStatus({ str: 1 }, "Atordoamento Ancestral: golpes que atordoam."),
  "semi-besta": raceStatus({ draw: 1 }, "Frenesi Controlado: agilidade vira carta."),
  "besta": raceStatus({ str: 1 }, "Frenesi: força bruta."),
  "lizard": raceStatus({ block: 6 }, "Escamas de Aço: defesa natural."),
  "aqua": raceStatus({ ep: 6 }, "Selos do Além: energia dos selos."),
  "morto-vivo": raceStatus({ hp: 6 }, "Criação Indesejada: teimosia em não morrer."),
  "demonio": raceStatus({ ep: 6 }, "Injustiça Benigna: energia profana."),
  "divino": raceStatus({ block: 6 }, "Justiça Maldita: proteção refletida."),
  "driade": raceStatus({ hp: 6 }, "Floresta da Vida: regeneração."),
  "lupino": raceStatus({ draw: 1 }, "Instinto de Matilha: agilidade do bando."),
  "anao": raceStatus({ block: 6 }, "Constituição Anã: corpo resistente."),
  "orc": raceStatus({ str: 1 }, "Fúria Orc: força bruta."),
  "goblin": raceStatus({ str: 1 }, "Oportunista: dano em alvo ferido."),
  "oni": raceStatus({ str: 1 }, "Presença Demoníaca: pressão constante."),
  "gigante": raceStatus({ str: 1 }, "Força Colossal: força bruta."),
  "quimera": raceStatus({ ep: 6 }, "Mutação: energia instável."),
  "homunculo": raceStatus({ hp: 10 }, "Corpo Artificial: difícil de derrubar."),
  "dragonoide": raceStatus({ str: 1 }, "Lazuli: marcas que matam."),
  "umbral": raceStatus({ draw: 1 }, "Marca do Vazio: velocidade sombria."),
  "vampiro": raceStatus({ hp: 10 }, "Blood Hugh: vida que volta."),
  "fae": raceStatus({ str: 1 }, "Frenesi Maluco: +2 AGI e +2 ATK."),
  "doppelganger": raceStatus({ ep: 6 }, "Assimilação: energia copiada."),
  "kitsune": raceStatus({ ep: 6 }, "Mestre Ilusionista: energia das cartas."),
};

/** Bônus de status da raça (0 em tudo quando a raça não existe). */
export function raceStatusBonus(raceId: string): RaceStatus {
  return (
    RACE_STATUS[raceId] ?? raceStatus({}, "Raça desconhecida.")
  );
}

/** Linha legível do bônus de status da raça, para a ficha. */
export function raceBonusText(raceId: string): string {
  const b = raceStatusBonus(raceId);
  const parts: string[] = [];
  if (b.str > 0) parts.push(`+${b.str} de Força no início de cada batalha`);
  if (b.block > 0) parts.push(`+${b.block} de Escudo no início de cada batalha`);
  if (b.ep > 0) parts.push(`+${b.ep} de EP no início de cada batalha`);
  if (b.draw > 0) parts.push(`+${b.draw} carta no 1º turno de cada batalha`);
  if (b.hp > 0) parts.push(`+${b.hp} de HP máximo`);
  return parts.length > 0 ? parts.join(" · ") : "Sem bônus de status";
}

/** Linha legível do perfil de efeitos da classe, para a ficha. */
export function classProfileLine(classId: string): string {
  const entry = CLASS_PROFILES[classId];
  if (!entry) return "Sem perfil de efeitos";
  const profile = DECK_PROFILES[entry.profile];
  if (!profile) return "Sem perfil de efeitos";
  const counts: Record<string, number> = {};
  for (const slot of profile.slots) counts[slot.kind] = (counts[slot.kind] ?? 0) + 1;
  const labels: Record<string, string> = {
    atk: "ATK",
    buff: "buff",
    debuff: "debuff",
    heal: "heal",
    defesa: "defesa",
    compra: "compra",
  };
  const mix = Object.keys(counts)
    .map((k) => `${counts[k]} ${labels[k] ?? k}`)
    .join(" · ");
  return `${profile.name} — ${mix}`;
}

/** Os 3 efeitos da afinidade, com o 3º marcado como auge. */
export function affinityStagesLine(affinityId: AffinityId): string {
  const stages = AFFINITY_EFFECTS[affinityId];
  if (!stages) return "Sem efeitos de afinidade";
  return `${stages[0]} → ${stages[1]} → ${stages[2]} (auge)`;
}

// ---------------------------------------------------------------------------
// O gerador (função pura, sem React)
// ---------------------------------------------------------------------------

export interface GeneratedPreset {
  raceId: string;
  classId: string;
  affinityId: AffinityId;
  /** Nome do perfil de efeitos da classe. */
  profileName: string;
  /** Descrição do perfil de efeitos da classe. */
  profileDesc: string;
  /** Linha "Efeito:" da ficha. */
  effectLine: string;
  /** Linha "Status:" da ficha. */
  statusLine: string;
  /** Linha "Afinidade:" da ficha (3 estágios, 3º é o auge). */
  affinityLine: string;
  /** Baralho gerado: sempre 7 cartas, ids g0..g6. */
  cards: CustomCard[];
}

const ROMAN = ["", "II", "III", "IV", "V", "VI", "VII"];

/** Nome de uma carta gerada, com número romano quando o nome repete. */
function cardName(
  kind: CustomCardKind,
  cost: number,
  tema: string,
  stages: [string, string, string],
  used: Set<string>,
): string {
  let base: string;
  if (kind === "atk") {
    base = cost >= 2 ? `Impacto de ${tema}` : `Golpe de ${tema}`;
  } else if (kind === "buff") {
    base = `Força de ${tema}`;
  } else if (kind === "debuff") {
    // A carta de debuff É o efeito da afinidade: 1 PA = 1º estágio,
    // 2 PA = 2º estágio (o 3º estágio é o auge, na ficha).
    base = stages[cost >= 2 ? 1 : 0];
  } else if (kind === "heal") {
    base = `Renovo de ${tema}`;
  } else if (kind === "defesa") {
    base = `Guarda de ${tema}`;
  } else {
    base = `Foco de ${tema}`;
  }
  let name = base;
  let n = 1;
  while (used.has(name)) {
    n += 1;
    name = `${base} ${ROMAN[n - 1] ?? n}`;
  }
  used.add(name);
  return name;
}

/**
 * Gera o preset de uma combinação raça+classe+afinidade:
 * classe define o efeito (perfil do baralho), raça define o status e
 * afinidade define os efeitos em 3 estágios. Devolve null quando a
 * combinação não existe no catálogo.
 */
export function generatePreset(
  raceId: string,
  classId: string,
  affinityId: AffinityId,
): GeneratedPreset | null {
  const race = raceById(raceId);
  const cls = classById(classId);
  const aff = affinityById(affinityId);
  const entry = CLASS_PROFILES[classId];
  const status = RACE_STATUS[raceId];
  const profile = entry ? DECK_PROFILES[entry.profile] : undefined;
  const stages = AFFINITY_EFFECTS[affinityId];
  if (!race || !cls || !aff || !entry || !status || !profile || !stages) {
    return null;
  }
  const used = new Set<string>();
  const cards: CustomCard[] = profile.slots.map((slot, i) => ({
    id: `g${i}`,
    name: cardName(slot.kind, slot.cost, entry.tema, stages, used),
    kind: slot.kind,
    cost: slot.cost,
  }));
  return {
    raceId,
    classId,
    affinityId,
    profileName: profile.name,
    profileDesc: profile.desc,
    effectLine: classProfileLine(classId),
    statusLine: raceBonusText(raceId),
    affinityLine: affinityStagesLine(affinityId),
    cards,
  };
}

/** Bônus de batalha da raça (Força/Escudo/EP/carta), sem o HP. */
export function raceBattleBonus(raceId: string): ClassBattleBonus {
  const b = raceStatusBonus(raceId);
  return { str: b.str, block: b.block, ep: b.ep, draw: b.draw };
}
