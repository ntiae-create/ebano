export interface BossTemplate {
  id: string;
  name: string;
  title: string;
  minLevel: number;
  hpPer: number;
  atkPer: number;
  defPer: number;
  affinityId: string;
}

export const BOSS_TEMPLATES: BossTemplate[] = [
  { id: "lobo-alfa", name: "Lobo de Myrk", title: "Alfa da Clareira", minLevel: 8, hpPer: 55, atkPer: 3.2, defPer: 1.4, affinityId: "vento" },
  { id: "reitor", name: "Reitor Vael", title: "Torre de Lúmen", minLevel: 40, hpPer: 70, atkPer: 3.6, defPer: 2.0, affinityId: "luz" },
  { id: "wyrm", name: "Wyrm de Drakenspire", title: "Ossada Ainda Quente", minLevel: 50, hpPer: 90, atkPer: 4.1, defPer: 2.4, affinityId: "fogo" },
  { id: "rainha-sal", name: "Rainha de Sal", title: "Corte Afogada", minLevel: 60, hpPer: 85, atkPer: 3.8, defPer: 2.2, affinityId: "gelo" },
  { id: "trono", name: "O Trono Vazio", title: "Coroa Oca", minLevel: 80, hpPer: 100, atkPer: 4.4, defPer: 2.8, affinityId: "trevas" },
  { id: "eixo", name: "Guardião-Eixo", title: "Terras da Fenda", minLevel: 90, hpPer: 95, atkPer: 4.2, defPer: 2.6, affinityId: "caos" },
  { id: "gemeo", name: "Gêmeo Eclipse", title: "Eclipsera", minLevel: 120, hpPer: 110, atkPer: 4.8, defPer: 3.0, affinityId: "trevas" },
  { id: "leviathan", name: "Leviatã Invertido", title: "Mar Oco", minLevel: 160, hpPer: 120, atkPer: 5.0, defPer: 3.2, affinityId: "gelo" },
  { id: "jardineiro", name: "Jardineiro sem Estação", title: "Jardim Morto", minLevel: 110, hpPer: 88, atkPer: 4.0, defPer: 2.3, affinityId: "terra" },
  { id: "costela", name: "Costela Andante", title: "Descanso dos Titãs", minLevel: 140, hpPer: 130, atkPer: 4.6, defPer: 3.4, affinityId: "terra" },
  { id: "cinder", name: "Cinder-Warden", title: "Cinzas de Vhar", minLevel: 70, hpPer: 92, atkPer: 4.3, defPer: 2.1, affinityId: "fogo" },
  { id: "vazio", name: "Vazio com Nome", title: "Nihilum", minLevel: 100, hpPer: 105, atkPer: 4.5, defPer: 2.5, affinityId: "caos" },
];

export const MOB_NAMES = [
  "Lobo Cinza",
  "Bandido da Estrada",
  "Golem de Seixo",
  "Espectro Menor",
  "Cultista da Fenda",
  "Serpente de Sal",
  "Autômato Quebrado",
  "Fae Danado",
  "Oni Menor",
  "Carniça de Jardim",
  "Escama Perdida",
  "Sombra de Corredor",
];
