// Caos do Vazio — catálogo de criação de personagem.
//
// As 25 raças, 43 classes e 8 afinidades são as do Platis_Raizes
// (src/data/catalog.ts, HEAD c725571), copiadas sem alteração de nomes,
// ids, passivas ou descrições. O que o jogo faz com cada uma está
// documentado no README: afinidade define o elemento das cartas de ATK,
// o tier da raça dá bônus de HP, o atributo principal da classe dá um
// bônus inicial de batalha, e as passivas aparecem como texto na ficha
// (não são mecânicas completas neste jogo de cartas).

export type Tier = "basic" | "rare" | "legendary" | "extreme" | "extra";
export type AffinityId = "fogo" | "agua" | "terra" | "vento" | "luz" | "trevas" | "magico" | "fisico";

export interface CatalogRace {
  id: string;
  name: string;
  tier: Tier;
  passive: string;
  desc: string;
}

export interface CatalogClass {
  id: string;
  name: string;
  primary: string;
  passive: string;
  desc: string;
}

export interface CatalogAffinity {
  id: AffinityId;
  name: string;
  symbol: string;
  color: string;
}

export const TIER_LABEL: Record<Tier, string> = {
  basic: "Normal",
  rare: "Normal",
  legendary: "Legendary",
  extreme: "Extreme",
  extra: "Extra",
};

export const RACES: CatalogRace[] = [
  {"id": "humano", "name": "Humano", "tier": "basic", "passive": "Adaptatividade", "desc": "Ao sofrer um efeito negativo pela primeira vez, adapta-se a ele. Na próxima aplicação do mesmo efeito, sua duração é reduzida em 1 turno."},
  {"id": "meio-elfo", "name": "Meio-elfo", "tier": "basic", "passive": "Atordoamento Élfico", "desc": "Ataques e habilidades possuem 20% de chance de causar Stun no alvo."},
  {"id": "elfo", "name": "Elfo", "tier": "basic", "passive": "Atordoamento Ancestral", "desc": "Ataques e habilidades possuem 40% de chance de causar Stun no alvo."},
  {"id": "semi-besta", "name": "Semi-besta", "tier": "basic", "passive": "Frenesi Controlado", "desc": "Ao ficar com 50% ou menos de HP, recebe +2 AGI até o fim do combate."},
  {"id": "besta", "name": "Besta", "tier": "basic", "passive": "Frenesi", "desc": "Ao ficar com 50% ou menos de HP, recebe +3 ATK até o fim do combate."},
  {"id": "lizard", "name": "Lizard", "tier": "rare", "passive": "Escamas de Aço", "desc": "Recebe 10% menos dano físico."},
  {"id": "aqua", "name": "Aqua", "tier": "rare", "passive": "Selos do Além", "desc": "Ataques possuem 20% de chance de aplicar um Selo do Além, reduzindo em 10% a recuperação de HP do alvo durante 2 turnos."},
  {"id": "morto-vivo", "name": "Morto-vivo", "tier": "rare", "passive": "Criação Indesejada", "desc": "Ao receber dano que o levaria a 0 HP, possui 20% de chance de permanecer com 1 HP."},
  {"id": "demonio", "name": "Demônio", "tier": "rare", "passive": "Injustiça Benigna", "desc": "Possui 20% de chance de ignorar completamente um efeito negativo recebido."},
  {"id": "divino", "name": "Divino", "tier": "rare", "passive": "Justiça Maldita", "desc": "Possui 20% de chance de refletir um efeito negativo recebido de volta ao inimigo que o aplicou."},
  {"id": "driade", "name": "Dríade", "tier": "rare", "passive": "Floresta da Vida", "desc": "Enquanto estiver em terreno natural, recupera 2% do HP máximo por turno."},
  {"id": "lupino", "name": "Lupino", "tier": "rare", "passive": "Instinto de Matilha", "desc": "Quando houver pelo menos 1 aliado próximo, recebe +2 AGI."},
  {"id": "anao", "name": "Anão", "tier": "rare", "passive": "Constituição Anã", "desc": "Ao receber um ataque que reduziria seu HP para 50% ou menos, recebe +2 DEF até o fim do combate."},
  {"id": "orc", "name": "Orc", "tier": "rare", "passive": "Fúria Orc", "desc": "FERA COVARDE — Ao entrar na batalha, todo personagem com nível inferior ou igual ao do Orc perde -1 de todos os atributos."},
  {"id": "goblin", "name": "Goblin", "tier": "rare", "passive": "Oportunista", "desc": "Ao atacar um inimigo com 50% ou menos de HP, causa +20% de dano."},
  {"id": "oni", "name": "Oni", "tier": "rare", "passive": "Presença Demoníaca", "desc": "Inimigos próximos ao Oni sofrem -2 DEF enquanto ele estiver em combate."},
  {"id": "gigante", "name": "Gigante", "tier": "rare", "passive": "Força Colossal", "desc": "Ataques básicos possuem 20% de chance de causar Stun."},
  {"id": "quimera", "name": "Quimera", "tier": "rare", "passive": "Mutação", "desc": "No início da batalha, recebe +2 em um atributo aleatório."},
  {"id": "homunculo", "name": "Homúnculo", "tier": "rare", "passive": "Corpo Artificial", "desc": "Ao ser derrotado, o Homúnculo não morre nem concede XP. Fica em Stun. Ao ser tocado por qualquer personagem, é reativado e retorna ao combate."},
  {"id": "dragonoide", "name": "Dragonoide", "tier": "legendary", "passive": "Lazuli", "desc": "Sempre que acertar um inimigo, aplica 1 Marca Dracônica nesse alvo, até o máximo de 5 marcas. Ao atingir 5 marcas no mesmo alvo, todas são consumidas e o Dragonoide ativa o Efeito da Morte, causando dano adicional igual à soma do dano final de todos os ataques que geraram essas marcas. Em seguida, ativa a Fúria do Dragão."},
  {"id": "umbral", "name": "Umbral", "tier": "legendary", "passive": "Marca do Vazio", "desc": "Seus ataques aplicam 1 Marca Umbral no alvo. Ao atingir 3 Marcas, elas são consumidas e o alvo fica Cego por 1 turno."},
  {"id": "vampiro", "name": "Vampiro", "tier": "extreme", "passive": "Blood Hugh", "desc": "O Vampiro possui 3 Blood para acumular. Cada uma de suas 3 habilidades base possui um efeito Blood. Ao alcançar 3 Blood, atinge seu estado máximo de regeneração, mantendo o Roubo de Vida máximo pelo restante da partida."},
  {"id": "fae", "name": "Fae", "tier": "extreme", "passive": "Frenesi Maluco", "desc": "Ao entrar na batalha, entra imediatamente em Frenesi, mas mantém controle total de suas ações. Recebe +2 AGI e +2 ATK."},
  {"id": "doppelganger", "name": "Doppelganger", "tier": "extra", "passive": "Assimilação", "desc": "Recebe 1 Stack de Assimilação por turno. Ao alcançar 5 Stacks, pode assimilar, uma vez por batalha, um personagem, jogador ou monstro válido. Durante a assimilação, assume os valores atuais, classe, habilidades e passivas do ser assimilado."},
  {"id": "kitsune", "name": "Kitsune", "tier": "extra", "passive": "Mestre Ilusionista, Cartas do Além", "desc": "Stack de Ilusão: recebe 1 Stack de Ilusão por turno de ataques. Ao alcançar 3 Stacks, cria uma Ilusão. Quando a Ilusão for atacada, acumula Stacks do Além. Ao alcançar 3 Stacks do Além, torna-se imune aos próximos 2 ataques."}
];

export const CLASSES: CatalogClass[] = [
  {"id": "assassino", "name": "Assassino", "primary": "AGI", "passive": "Ponto Fraco", "desc": "Ao atacar um inimigo pelas costas ou enquanto estiver em Furtividade, causa +25% de dano."},
  {"id": "berserk", "name": "Berserk", "primary": "ATK", "passive": "Fúria Crescente", "desc": "A cada 10% de HP perdido, recebe +1 ATK. Ao chegar a 50% de HP, entra em Fúria Máxima, acumulando +5 ATK. O bônus não aumenta abaixo de 50% de HP."},
  {"id": "guerreiro", "name": "Guerreiro", "primary": "ATK", "passive": "Postura de Combate", "desc": "No início do turno escolhe uma postura: Ofensiva concede +2 ATK, Defensiva concede +2 DEF ou Mobilidade concede +2 AGI. A postura dura até o início do próximo turno."},
  {"id": "tank", "name": "Tank", "primary": "DEF", "passive": "Muralha", "desc": "Quando um aliado próximo recebe dano, o Tank pode assumir 50% desse dano. Enquanto estiver na linha de frente, aliados próximos recebem +3 DEF."},
  {"id": "feiticeiro", "name": "Feiticeiro", "primary": "ATK MGC", "passive": "Magic Booster", "desc": "Cada skill utilizada concede +1 ATK MGC. Ao alcançar +5, ativa Descontrole de Mana: causa dano a todos na área igual ao MP restante e reseta os acúmulos."},
  {"id": "mago", "name": "Mago", "primary": "INT", "passive": "Octagrama Arcano", "desc": "Usar uma habilidade de afinidade diferente da anterior concede +1 stack. Ao alcançar 8 stacks, o próximo ataque ou habilidade causa +50% de dano mágico, aplica os efeitos das 8 afinidades e restaura 100% do MP. Depois, os stacks são resetados."},
  {"id": "bufao", "name": "Bufão", "primary": "AGI", "passive": "Carta do Louco", "desc": "Entra no combate com 1 stack. Cada stack concede +1 AGI. Ao alcançar 5 stacks, recebe +25% AGI e ativa automaticamente EXTREMISTA. EXTREMISTA converte a AGI em dano, causando 100% de ATK. Só pode ocorrer uma vez por batalha."},
  {"id": "alquimista", "name": "Alquimista", "primary": "INT", "passive": "Preparação Alquímica", "desc": "Seus ataques possuem 30% de chance de aplicar Veneno. Após acertar 3 vezes um inimigo envenenado, aplica Atordoamento."},
  {"id": "arqueiro", "name": "Arqueiro", "primary": "AGI", "passive": "Concentração Absoluta", "desc": "Precisa acertar 2 ataques consecutivos para entrar em Concentração. Enquanto estiver concentrado, seus ataques recebem dano adicional multiplicado por 2."},
  {"id": "lanceiro", "name": "Lanceiro", "primary": "ATK", "passive": "Domínio da Lança", "desc": "Enquanto um inimigo estiver dentro do alcance da lança, recebe +2 ATK. Se o inimigo entrar ou sair do alcance da lança, o próximo ataque causa +50% de dano."},
  {"id": "cacador", "name": "Caçador", "primary": "ATK", "passive": "Marca do Caçador", "desc": "O primeiro ataque marca o alvo por 3 turnos. O alvo marcado recebe +20% de dano dos ataques do Caçador."},
  {"id": "clerigo", "name": "Clérigo", "primary": "RES", "passive": "Bênção Sagrada", "desc": "Uma habilidade de cura ou suporte concede 1 stack por 2 turnos. Cada stack concede +1 DEF e +1 RES. Ao alcançar 3 stacks, consome todos e cura 10% do HP máximo."},
  {"id": "necromante", "name": "Necromante", "primary": "ATK MGC", "passive": "Servos da Morte", "desc": "Pode coletar uma Alma do cadáver de um inimigo. Ao possuir 3 Almas, pode reviver um inimigo derrotado como Servo com 50% dos atributos anteriores."},
  {"id": "ceifador", "name": "Ceifador", "primary": "ATK", "passive": "Colheita Sombria", "desc": "Ao desferir o golpe final em um inimigo, utiliza sua Alma para transformar o dano do golpe final em cura distribuída entre os aliados."},
  {"id": "monge", "name": "Monge", "primary": "AGI", "passive": "Disciplina Corporal", "desc": "A cada 3 ataques consecutivos recebe +1 Disciplina. Cada stack concede +1 AGI e +1 DEF. Ao alcançar 3 stacks, ativa Estado de Disciplina por 2 turnos."},
  {"id": "bardo", "name": "Bardo", "primary": "INT", "passive": "Sinfonia de Almanaque", "desc": "Uma habilidade de suporte concede 1 stack aos aliados dentro da área de influência por 2 turnos. Cada stack concede +1 em todos os atributos."},
  {"id": "invocador", "name": "Invocador", "primary": "INT", "passive": "Vínculo de Invocação", "desc": "Invocar uma criatura diferente da anterior concede +1 stack. Ao alcançar 5 stacks e possuir nível 20, desbloqueia ALEISTER."},
  {"id": "oraculo", "name": "Oráculo", "primary": "INT", "passive": "Presságio", "desc": "Antes da batalha pode utilizar Premonição. Durante a batalha, prever a ação de um inimigo concede +1 stack. Ao alcançar 3 stacks, prevê e evita o próximo ataque inimigo."},
  {"id": "druida", "name": "Druida", "primary": "RES", "passive": "Comunhão Natural", "desc": "Em terreno natural recebe +2 DEF e +2 RES. Utilizar uma habilidade da natureza concede +1 stack. Ao alcançar 3 stacks, restaura 10% HP e MP."},
  {"id": "artifice", "name": "Artífice", "primary": "INT", "passive": "Mestre das Criações", "desc": "Pode criar 3 projetos diferentes utilizando seus próprios atributos e recursos. Após completar os 3, desbloqueia a 4ª criação: Engenhoca Viva."},
  {"id": "duelista", "name": "Duelista", "primary": "ATK", "passive": "Domínio do Duelo", "desc": "Cada acerto concede +1 stack. Ao alcançar 3 stacks, puxa o inimigo para um Domínio separado de duelo. Pode criar 1 Clone com 50% dos atributos."},
  {"id": "buffer-healer", "name": "BUFFER/HEALER", "primary": "RES", "passive": "Ressonância Vital", "desc": "Cada cura ou buff concede +1 stack. Cada stack aumenta em 10% a eficiência de cura ou buff. Ao alcançar 3 stacks, ativa Ressonância Máxima."},
  {"id": "paladino", "name": "Paladino", "primary": "RES", "passive": "Juramento Sagrado", "desc": "No início do combate escolhe 1 aliado. 20% do dano recebido pelo aliado é transferido para o Paladino."},
  {"id": "bruxo", "name": "Bruxo", "primary": "ATK MGC", "passive": "Pacto Profano", "desc": "Ao utilizar uma habilidade pode consumir 10% do HP atual. Habilidades ofensivas causam +25% de dano."},
  {"id": "ronin", "name": "Ronin", "primary": "ATK", "passive": "Caminho do Ronin", "desc": "Se não realizar ataques durante o turno, entra em Postura de Espera. O próximo ataque causa +50% de dano."},
  {"id": "espadachim", "name": "Espadachim", "primary": "ATK", "passive": "Espadachim Silencioso", "desc": "Cada turno em combate concede +1 ATK. Ao alcançar 5 turnos, sua espada desperta, concedendo +25% de dano físico."},
  {"id": "xama", "name": "Xamã", "primary": "INT", "passive": "Pacto dos Espíritos", "desc": "Antes da batalha escolhe permanentemente 1 Espírito Ancestral com benefício único (Fera, Guardião ou Elemental)."},
  {"id": "runomante", "name": "Runomante", "primary": "INT", "passive": "Runa Primordial", "desc": "Possui 8 runas elementais. Cada habilidade de afinidade diferente concede +1 stack. Ao completar as 8, o próximo ataque recebe Efeito da Morte."},
  {"id": "dancarino-de-laminas", "name": "Dançarino de Lâminas", "primary": "AGI", "passive": "Dança da Morte", "desc": "Mover-se durante o turno concede +2 AGI. Se acertar 3 inimigos diferentes no mesmo turno, ativa Dança da Morte."},
  {"id": "cryomante", "name": "Cryomante", "primary": "ATK MGC", "passive": "Coração Glacial", "desc": "Cada dano causado com Gelo ou Água aplica 1 Congelamento. Ao alcançar 3, o alvo fica Congelado por 1 turno."},
  {"id": "batedor", "name": "Batedor", "primary": "AGI", "passive": "Olhos do Predador", "desc": "Detecta inimigos escondidos, camuflados ou invisíveis. Ataques contra inimigos revelados causam +20% de dano."},
  {"id": "gladiador", "name": "Gladiador", "primary": "ATK", "passive": "Arena Sangrenta", "desc": "Ao entrar no combate escolhe 1 inimigo como Adversário. Enquanto luta contra ele recebe +2 ATK, +2 DEF e +20% de dano."},
  {"id": "cavaleiro", "name": "Cavaleiro", "primary": "DEF", "passive": "Investida Montada", "desc": "No início do turno pode executar uma Investida. O próximo ataque recebe +50% de dano e empurra o alvo."},
  {"id": "cavaleiro-celeste", "name": "Cavaleiro Celeste", "primary": "AGI", "passive": "Ascensão Celestial", "desc": "No início do combate pode ascender e ficar no ar. Enquanto aéreo recebe +2 AGI e ataques corpo a corpo do chão causam -30% de dano."},
  {"id": "elementalista", "name": "Elementalista", "primary": "ATK MGC", "passive": "Convergência Elemental", "desc": "Pode utilizar as 8 afinidades. Utilizar uma afinidade diferente da anterior concede +10% de efeito. Ao utilizar 4 afinidades diferentes, ativa Convergência."},
  {"id": "anatomista", "name": "Anatomista", "primary": "INT", "passive": "Anatomia Perfeita", "desc": "Após atingir o mesmo inimigo 3 vezes, revela seu Ponto Vital por 2 turnos. Ataques contra o Ponto Vital causam +25% de dano."},
  {"id": "domador", "name": "Domador", "primary": "INT", "passive": "Laço Bestial", "desc": "Pode criar um vínculo com 1 criatura aliada. O Domador compartilha 20% do dano recebido com a criatura."},
  {"id": "pugilista", "name": "Pugilista", "primary": "ATK", "passive": "Punhos de Ferro", "desc": "Não utiliza armas. A partir do 3º ataque consecutivo recebe +2 AGI. A partir do 5º recebe +2 ATK."},
  {"id": "cronomante", "name": "Cronomante", "primary": "INT", "passive": "Distorção Temporal", "desc": "Uma vez por combate, quando o Cronomante ou um aliado próximo ficar com 30% ou menos de HP, pode ativar Retrocesso Temporal."},
  {"id": "alquimista-sombrio", "name": "Alquimista Sombrio", "primary": "ATK MGC", "passive": "Transmutação Profana", "desc": "Pode converter o próprio HP. Uma habilidade pode sacrificar 5% do HP máximo. Habilidades ofensivas causam +25% de dano."},
  {"id": "mestre-de-marionetes", "name": "Mestre de Marionetes", "primary": "INT", "passive": "Fios do Destino", "desc": "A Marionete é sua principal arma. Pode criar um vínculo com um inimigo. 20% do dano causado ao Mestre é transferido ao alvo vinculado."},
  {"id": "armadilheiro", "name": "Armadilheiro", "primary": "AGI", "passive": "Armadilha Mortal", "desc": "Pode preparar armadilhas escondidas: Explosiva, Imobilizadora ou Serrilha. Máximo de 3 armadilhas."},
  {"id": "ilusionista", "name": "Ilusionista", "primary": "INT", "passive": "Inversão Sensorial", "desc": "Ao atingir um inimigo pode aplicar inversão da percepção por 2 turnos. Após 4 inimigos diferentes, pode inverter atributos básicos."}
];

export const AFFINITIES = [
  { id: "fogo" as const, name: "Fogo", symbol: "🔥", color: "#e53e3e" },
  { id: "agua" as const, name: "Água", symbol: "💧", color: "#3182ce" },
  { id: "terra" as const, name: "Terra", symbol: "🪨", color: "#68d391" },
  { id: "vento" as const, name: "Vento", symbol: "💨", color: "#a0aec0" },
  { id: "luz" as const, name: "Luz", symbol: "☀️", color: "#ecc94b" },
  { id: "trevas" as const, name: "Trevas", symbol: "🌙", color: "#9f7aea" },
  { id: "magico" as const, name: "Mágico", symbol: "✨", color: "#ed64a6" },
  { id: "fisico" as const, name: "Físico", symbol: "⚔️", color: "#cbd5e0" },
];

// Efeitos de afinidade em 3 estágios (tabela única aprovada pelo Jota:
// cada afinidade tem os seus, sem repetição). Usados na ficha do
// personagem e como texto; o motor de cartas não aplica esses efeitos.
export const AFFINITY_EFFECTS: Record<AffinityId, [string, string, string]> = {
  fogo: ["Queimadura", "Combustão", "Explosão"],
  agua: ["Molhado", "Frio", "Congelado"],
  vento: ["Rajada", "Empurrão", "Domo"],
  terra: ["Lentidão", "Enraizamento", "Petrificação"],
  fisico: ["Impacto", "Esmagamento", "Stun"],
  magico: ["Centelha", "Distorção", "Infect"],
  luz: ["Clarão", "Purificação", "Proteção"],
  trevas: ["Escuridão", "Maldição", "Drenagem"],
};

// Elemento que as cartas de ATK do personagem usam, por afinidade.
// O jogo tem 3 elementos de fraqueza nos inimigos (Brasa, Aço, Vazio):
// fogo vira Brasa, físico vira Aço e mágico vira Vazio — então essas 3
// afinidades exploram fraquezas. As outras 5 mantêm o nome da afinidade
// como elemento e não acertam nenhuma fraqueza atual (ver README).
export const AFFINITY_ELEM: Record<AffinityId, string> = {
  fogo: "Brasa",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
  luz: "Luz",
  trevas: "Trevas",
  magico: "Vazio",
  fisico: "Aço",
};

// Bônus de HP máximo pelo tier da raça (sobre o HP base de 72).
export const TIER_HP_BONUS: Record<Tier, number> = {
  basic: 0,
  rare: 6,
  legendary: 10,
  extreme: 14,
  extra: 10,
};

export interface ClassBattleBonus {
  /** +Força no início de cada batalha. */
  str: number;
  /** +Escudo no início de cada batalha. */
  block: number;
  /** +EP no início de cada batalha. */
  ep: number;
  /** +cartas compradas no primeiro turno de cada batalha. */
  draw: number;
}

// Bônus inicial de batalha pelo atributo principal da classe.
export function classBonus(primary: string): ClassBattleBonus {
  switch (primary) {
    case "ATK":
      return { str: 1, block: 0, ep: 0, draw: 0 };
    case "DEF":
      return { str: 0, block: 6, ep: 0, draw: 0 };
    case "RES":
      return { str: 0, block: 0, ep: 12, draw: 0 };
    case "AGI":
      return { str: 0, block: 0, ep: 0, draw: 1 };
    case "INT":
      return { str: 0, block: 0, ep: 12, draw: 0 };
    case "ATK MGC":
      return { str: 1, block: 0, ep: 0, draw: 0 };
    default:
      return { str: 0, block: 0, ep: 0, draw: 0 };
  }
}

export function raceById(id: string): CatalogRace | undefined {
  return RACES.find((r) => r.id === id);
}

export function classById(id: string): CatalogClass | undefined {
  return CLASSES.find((c) => c.id === id);
}

export function affinityById(id: string): CatalogAffinity | undefined {
  return AFFINITIES.find((a) => a.id === id);
}
