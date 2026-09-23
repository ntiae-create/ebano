import type { CrestDef } from "./types";

export const CRESTS: CrestDef[] = [
  {
    id: "leao",
    name: "Brasão do Leão",
    ability: "Rugido",
    desc: "Concede presença de batalha. +ataque e primeira stack de classe ao entrar em combate.",
    bonus: { str: 2, atk: 6, cha: 1 },
  },
  {
    id: "serpente",
    name: "Brasão da Serpente",
    ability: "Peçonha",
    desc: "O golpe deixa um fio de veneno. Dano extra ao longo do turno inimigo.",
    bonus: { dex: 2, int: 1 },
  },
  {
    id: "aguia",
    name: "Brasão da Águia",
    ability: "Olho-de-cima",
    desc: "Lê o tempo do golpe. +crítico e iniciativa.",
    bonus: { dex: 3, crit: 8 },
  },
  {
    id: "lobo",
    name: "Brasão do Lobo",
    ability: "Matilha",
    desc: "+4% de dano por aliado vivo na mesa, até 5.",
    bonus: { str: 1, dex: 1, con: 1 },
  },
  {
    id: "dragao",
    name: "Brasão do Dragão",
    ability: "Sopro Herdado",
    desc: "Amplifica a afinidade escolhida em 18%.",
    bonus: { atk: 4, str: 1, int: 1 },
  },
  {
    id: "casco",
    name: "Brasão do Casco",
    ability: "Carapaça",
    desc: "A primeira ferida de cada combate é reduzida à metade.",
    bonus: { con: 3, def: 10 },
  },
  {
    id: "fenix",
    name: "Brasão da Fênix",
    ability: "Cinza Quente",
    desc: "Uma vez por combate, ao cair, reergue com 20% da vida.",
    bonus: { wis: 2, cha: 1, con: 1 },
  },
  {
    id: "corvo",
    name: "Brasão do Corvo",
    ability: "Agouro",
    desc: "Revela tesouros e portais num raio maior. +crítico sombrio.",
    bonus: { int: 2, wis: 2, crit: 5 },
  },
];

export const CREST_BY_ID = Object.fromEntries(CRESTS.map((c) => [c.id, c])) as Record<string, CrestDef>;
