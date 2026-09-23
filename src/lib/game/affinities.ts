import type { AffinityDef } from "./types";

export const AFFINITIES: AffinityDef[] = [
  { id: "fogo", name: "Fogo", desc: "Queima contínua. Amplifica dano mágico ofensivo.", verb: "incendeia" },
  { id: "gelo", name: "Gelo", desc: "Retém. Reduz a iniciativa do alvo após o golpe.", verb: "congela" },
  { id: "raio", name: "Raio", desc: "Cruza a guarda. Chance extra de crítico.", verb: "eletrocuta" },
  { id: "terra", name: "Terra", desc: "Pesa. Converte parte do dano em solidez.", verb: "esmaga" },
  { id: "vento", name: "Vento", desc: "Desvia. Aumenta esquiva após atacar.", verb: "cortavento" },
  { id: "luz", name: "Luz", desc: "Revela e restaura. Cura com mais eficiência.", verb: "irradia" },
  { id: "trevas", name: "Trevas", desc: "Drena. Rouba uma fração da vida causada.", verb: "consome" },
  { id: "caos", name: "Caos", desc: "Não repete o mesmo verbo duas vezes.", verb: "distorce" },
];

export const AFFINITY_BY_ID = Object.fromEntries(AFFINITIES.map((a) => [a.id, a])) as Record<
  string,
  AffinityDef
>;
