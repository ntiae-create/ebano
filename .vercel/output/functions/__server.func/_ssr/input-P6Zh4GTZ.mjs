import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/input-P6Zh4GTZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RACE_EVO_LEVELS = [40, 80];
var CLASS_EVO_LEVELS = [50, 90];
var HUNGER_DRAIN_PER_SEC = 100 / 2400;
var THIRST_DRAIN_PER_SEC = 100 / 1500;
var SAVE_KEY = "ebano:tables";
var PEER_KEY = "ebano:peer";
var NAME_KEY = "ebano:name";
function getPeerId() {
	if (typeof window === "undefined") return "p-ssr";
	let id = localStorage.getItem(PEER_KEY);
	if (!id) {
		id = `p-${Math.random().toString(36).slice(2, 10)}`;
		localStorage.setItem(PEER_KEY, id);
	}
	return id;
}
function getStoredName() {
	if (typeof window === "undefined") return "";
	return localStorage.getItem("ebano:name") ?? "";
}
function setStoredName(name) {
	localStorage.setItem(NAME_KEY, name);
}
function saveTable(state) {
	try {
		const all = loadAll();
		const slim = {
			...state,
			slots: state.slots.map((s) => ({
				...s,
				character: s.character ? {
					...s.character,
					portrait: s.character.portrait
				} : null
			}))
		};
		all[state.code] = slim;
		localStorage.setItem(SAVE_KEY, JSON.stringify({
			v: 1,
			tables: all
		}));
	} catch {}
}
function loadTable(code) {
	return loadAll()[code] ?? null;
}
function listTables() {
	const all = loadAll();
	return Object.values(all).map((t) => ({
		code: t.code,
		master: t.masterPeerId,
		filled: t.slots.filter((s) => s.character).length
	}));
}
function loadAll() {
	try {
		const raw = localStorage.getItem(SAVE_KEY);
		if (!raw) return {};
		return JSON.parse(raw).tables ?? {};
	} catch {
		return {};
	}
}
var CONTINENTS = [
	{
		id: "valdara",
		name: "Valdara",
		lore: "Planícies de partida. Moinhos, estradas e a primeira pedra de portal.",
		biome: "grass",
		levelMin: 1,
		levelMax: 20,
		wx: .46,
		wy: .56,
		rx: .07,
		ry: .055,
		portals: ["lumen", "myrk"],
		guardian: {
			name: "Sentinela de Valdara",
			level: 18
		},
		zones: [
			"Vila do Marco",
			"Campo dos Moinhos",
			"Cripta Úmida",
			"Estrada Real"
		]
	},
	{
		id: "lumen",
		name: "Academia de Lúmen",
		lore: "Continente-campus. Guildas, aulas, arenas e o jardim dos portais sob a Torre do Reitor.",
		biome: "campus",
		levelMin: 1,
		levelMax: 45,
		wx: .56,
		wy: .46,
		rx: .08,
		ry: .07,
		academy: true,
		guilds: true,
		portals: [
			"valdara",
			"fenda",
			"solsticio"
		],
		guardian: {
			name: "Reitor Vael",
			level: 80
		},
		zones: [
			"Pátio Central",
			"Bibliotheca",
			"Arena de Provas",
			"Ala das Guildas",
			"Jardim dos Portais",
			"Dormitórios",
			"Torre do Reitor"
		]
	},
	{
		id: "myrk",
		name: "Myrkwood",
		lore: "Bosque que engole bússolas. Os fae cobram pedágio em nomes.",
		biome: "forest",
		levelMin: 8,
		levelMax: 35,
		wx: .34,
		wy: .5,
		rx: .075,
		ry: .06,
		portals: ["valdara", "umbral"],
		guardian: {
			name: "Carvalho-que-Olha",
			level: 42
		},
		zones: [
			"Limiar",
			"Clareira Mentirosa",
			"Raízes-Covil",
			"Ninho de Corvos"
		]
	},
	{
		id: "thalassia",
		name: "Thalassia",
		lore: "Arquipélago de pontes de sal. A maré escreve as ruas de novo toda lua.",
		biome: "sand",
		levelMin: 12,
		levelMax: 40,
		wx: .22,
		wy: .62,
		rx: .07,
		ry: .05,
		portals: ["afogada", "vire"],
		guardian: {
			name: "Almirante de Conchas",
			level: 55
		},
		zones: [
			"Cais Branco",
			"Atol dos Juramentos",
			"Fenda de Coral",
			"Farol Invertido"
		]
	},
	{
		id: "nihilum",
		name: "Nihilum",
		lore: "Estepe onde o céu desiste. Os umbrais abrem lojas à noite.",
		biome: "void",
		levelMin: 30,
		levelMax: 70,
		wx: .18,
		wy: .32,
		rx: .06,
		ry: .055,
		portals: ["umbral", "eclipsera"],
		guardian: {
			name: "Vazio com Nome",
			level: 90
		},
		zones: [
			"Feira Noturna",
			"Poço Seco",
			"Arquivo sem Paredes",
			"Portão Cego"
		]
	},
	{
		id: "draken",
		name: "Drakenspire",
		lore: "Serra de ossos de wyrm. O vento aqui tem dentes.",
		biome: "rock",
		levelMin: 25,
		levelMax: 65,
		wx: .68,
		wy: .32,
		rx: .065,
		ry: .06,
		portals: ["auricos", "cinzas"],
		guardian: {
			name: "Guarda-Escala",
			level: 88
		},
		zones: [
			"Degrau do Wyrm",
			"Forja Aberta",
			"Ninho Quebrado",
			"Cume Cego"
		]
	},
	{
		id: "solsticio",
		name: "Solstício",
		lore: "Campos altos onde o dia dura demais. Colheitas de luz.",
		biome: "grass",
		levelMin: 10,
		levelMax: 38,
		wx: .62,
		wy: .58,
		rx: .06,
		ry: .05,
		portals: ["lumen", "auricos"],
		guardian: {
			name: "Ceifeira Dourada",
			level: 48
		},
		zones: [
			"Terraço Solar",
			"Silo de Espelhos",
			"Caminho Longo",
			"Capela da Tarde"
		]
	},
	{
		id: "umbral",
		name: "Umbral",
		lore: "Continente-sombra. As estradas só existem se alguém as lembrar.",
		biome: "void",
		levelMin: 20,
		levelMax: 55,
		wx: .3,
		wy: .34,
		rx: .06,
		ry: .05,
		portals: [
			"myrk",
			"nihilum",
			"fenda"
		],
		guardian: {
			name: "Guardião sem Rosto",
			level: 72
		},
		zones: [
			"Rua que Falha",
			"Mercado Mudo",
			"Poço de Nomes",
			"Torre de Fumaça"
		]
	},
	{
		id: "cinzas",
		name: "Cinzas de Vhar",
		lore: "O vulcão ainda discute com a cidade que insistiu em ficar.",
		biome: "ash",
		levelMin: 28,
		levelMax: 68,
		wx: .78,
		wy: .42,
		rx: .06,
		ry: .055,
		portals: ["draken", "qadim"],
		guardian: {
			name: "Cinder-Warden",
			level: 95
		},
		zones: [
			"Rua Derretida",
			"Caldeira",
			"Templo de Vidro",
			"Fenda Magmática"
		]
	},
	{
		id: "frostheim",
		name: "Frostheim",
		lore: "Geleiras com portas. Os gigantes guardam o silêncio a sete chaves.",
		biome: "snow",
		levelMin: 22,
		levelMax: 60,
		wx: .5,
		wy: .18,
		rx: .08,
		ry: .055,
		portals: ["titas", "kael"],
		guardian: {
			name: "Jarl de Gelo Negro",
			level: 84
		},
		zones: [
			"Fiorde Mudo",
			"Salão de Osso",
			"Passo Cego",
			"Cripta Gelada"
		]
	},
	{
		id: "qadim",
		name: "Qadim",
		lore: "Mar de areia. As cidades viajam; os oásis, não.",
		biome: "sand",
		levelMin: 18,
		levelMax: 52,
		wx: .82,
		wy: .6,
		rx: .07,
		ry: .05,
		portals: ["cinzas", "vire"],
		guardian: {
			name: "Sultão das Dunas",
			level: 76
		},
		zones: [
			"Caravana Fixa",
			"Poço dos Espelhos",
			"Ziggurat Oco",
			"Tempestade Dormida"
		]
	},
	{
		id: "vire",
		name: "Ilhas de Vire",
		lore: "Vinte ilhas, vinte juras. Nenhuma delas se fala.",
		biome: "grass",
		levelMin: 14,
		levelMax: 44,
		wx: .14,
		wy: .78,
		rx: .065,
		ry: .045,
		portals: ["thalassia", "qadim"],
		guardian: {
			name: "Almirante dos Vinte Selos",
			level: 60
		},
		zones: [
			"Porto Quebrado",
			"Ilha sem Nome",
			"Farol Gêmeo",
			"Cova de Âncoras"
		]
	},
	{
		id: "coroa",
		name: "Coroa Oca",
		lore: "Um palácio do tamanho de um país, todo ele desabitado — oficialmente.",
		biome: "rock",
		levelMin: 35,
		levelMax: 80,
		wx: .42,
		wy: .28,
		rx: .055,
		ry: .05,
		portals: ["fenda", "eclipsera"],
		guardian: {
			name: "Trono Vazio",
			level: 120
		},
		zones: [
			"Salão das Máscaras",
			"Jardim Interno",
			"Cripta Real",
			"Varanda Cega"
		]
	},
	{
		id: "fenda",
		name: "Terras da Fenda",
		lore: "O umbigo dos portais. Aqui os caminhos se recusam a ser retos.",
		biome: "void",
		levelMin: 40,
		levelMax: 90,
		wx: .5,
		wy: .4,
		rx: .05,
		ry: .045,
		portals: [
			"lumen",
			"umbral",
			"coroa",
			"eclipsera"
		],
		guardian: {
			name: "Guardião-Eixo",
			level: 140
		},
		zones: [
			"Anel de Portais",
			"Mercado de Destinos",
			"Fenda Mãe",
			"Posto dos Cartógrafos"
		]
	},
	{
		id: "titas",
		name: "Descanso dos Titãs",
		lore: "Ossadas do tamanho de serras. Algo ainda ressona nos ossos.",
		biome: "rock",
		levelMin: 45,
		levelMax: 100,
		wx: .38,
		wy: .14,
		rx: .07,
		ry: .05,
		portals: ["frostheim", "kael"],
		guardian: {
			name: "Costela Andante",
			level: 160
		},
		zones: [
			"Vale da Costela",
			"Altar de Falange",
			"Poço Medular",
			"Ninho de Abutres"
		]
	},
	{
		id: "pantano",
		name: "Pântano Sussurro",
		lore: "A água fala baixo demais. Quem responde, fica.",
		biome: "forest",
		levelMin: 16,
		levelMax: 48,
		wx: .28,
		wy: .7,
		rx: .07,
		ry: .05,
		portals: ["myrk", "afogada"],
		guardian: {
			name: "Madre do Lodo",
			level: 66
		},
		zones: [
			"Passarela Podre",
			"Olho d'Água",
			"Cabana sem Porta",
			"Raiz Afogada"
		]
	},
	{
		id: "auricos",
		name: "Picos Áuricos",
		lore: "Montanhas de minério claro. As guildas mineram e rezam na mesma hora.",
		biome: "rock",
		levelMin: 20,
		levelMax: 58,
		wx: .7,
		wy: .5,
		rx: .055,
		ry: .055,
		portals: ["solsticio", "draken"],
		guardian: {
			name: "Golem de Veio",
			level: 82
		},
		zones: [
			"Trilha de Minério",
			"Mosteiro da Picareta",
			"Fenda Brilhante",
			"Cume do Contrato"
		]
	},
	{
		id: "afogada",
		name: "Corte Afogada",
		lore: "Um reino que escolheu a maré e nunca voltou à superfície.",
		biome: "water",
		levelMin: 32,
		levelMax: 75,
		wx: .2,
		wy: .48,
		rx: .06,
		ry: .05,
		portals: ["thalassia", "pantano"],
		guardian: {
			name: "Rainha de Sal",
			level: 110
		},
		zones: [
			"Trono Submerso",
			"Salão de Bolhas",
			"Arquivo Molhado",
			"Jardim de Anêmonas"
		]
	},
	{
		id: "eclipsera",
		name: "Eclipsera",
		lore: "Onde o sol e a lua dividem o mesmo trono — e não se falam.",
		biome: "void",
		levelMin: 50,
		levelMax: 110,
		wx: .58,
		wy: .22,
		rx: .065,
		ry: .05,
		portals: [
			"nihilum",
			"coroa",
			"fenda"
		],
		guardian: {
			name: "Gêmeo Eclipse",
			level: 180
		},
		zones: [
			"Umbral Solar",
			"Corte Lunar",
			"Fio do Meio",
			"Observatório Cego"
		]
	},
	{
		id: "kael",
		name: "Serras de Kael",
		lore: "Granito e vento. Os oni pintam máscaras nas pedras para que o frio respeite.",
		biome: "snow",
		levelMin: 26,
		levelMax: 62,
		wx: .62,
		wy: .12,
		rx: .06,
		ry: .045,
		portals: ["frostheim", "titas"],
		guardian: {
			name: "Máscara de Granito",
			level: 92
		},
		zones: [
			"Passo de Kael",
			"Mosteiro do Chifre",
			"Cânion Branco",
			"Altar de Gelo"
		]
	},
	{
		id: "jardim",
		name: "Jardim Morto",
		lore: "Um pomar que floresce para trás. As frutas lembram o futuro.",
		biome: "ash",
		levelMin: 38,
		levelMax: 88,
		wx: .74,
		wy: .7,
		rx: .055,
		ry: .045,
		portals: ["qadim", "oco"],
		guardian: {
			name: "Jardineiro sem Estação",
			level: 130
		},
		zones: [
			"Pomar Invertido",
			"Estufa de Ossos",
			"Poço de Sementes",
			"Cerca que Cresce"
		]
	},
	{
		id: "oco",
		name: "Mar Oco",
		lore: "Água debaixo de água. Navios navegam o avesso do fundo.",
		biome: "water",
		levelMin: 55,
		levelMax: 120,
		wx: .86,
		wy: .78,
		rx: .06,
		ry: .05,
		portals: ["jardim", "vire"],
		guardian: {
			name: "Leviathan invertido",
			level: 220
		},
		zones: [
			"Quilha para Cima",
			"Porto Interior",
			"Fossa Clara",
			"Trono do Avesso"
		]
	}
];
var CONTINENT_BY_ID = Object.fromEntries(CONTINENTS.map((c) => [c.id, c]));
var START_CONTINENT = "valdara";
function xmur3(str) {
	let h = 1779033703 ^ str.length;
	for (let i = 0; i < str.length; i++) {
		h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
		h = h << 13 | h >>> 19;
	}
	return () => {
		h = Math.imul(h ^ h >>> 16, 2246822507);
		h = Math.imul(h ^ h >>> 13, 3266489909);
		h ^= h >>> 16;
		return h >>> 0;
	};
}
function mulberry32(seed) {
	return function rng() {
		let t = seed += 1831565813;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function rngFrom(seed, salt = 0) {
	return mulberry32(xmur3(seed)() ^ salt);
}
function randInt(rng, min, max) {
	return min + Math.floor(rng() * (max - min + 1));
}
function pick(rng, arr) {
	return arr[Math.floor(rng() * arr.length)];
}
function shuffle(rng, arr) {
	const out = arr.slice();
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
var ITEMS = [
	{
		id: "adaga-iniciante",
		name: "Adaga de Início",
		slot: "weapon",
		kind: "equip",
		rarity: "comum",
		desc: "Gume curto, honesto.",
		atk: 6,
		reqLevel: 1
	},
	{
		id: "espada-iniciante",
		name: "Espada Curta",
		slot: "weapon",
		kind: "equip",
		rarity: "comum",
		desc: "Ferro de vila.",
		atk: 8,
		reqLevel: 1
	},
	{
		id: "cajado-iniciante",
		name: "Cajado de Freixo",
		slot: "weapon",
		kind: "equip",
		rarity: "comum",
		desc: "Ainda cheira a seiva.",
		mag: 8,
		atk: 2,
		reqLevel: 1
	},
	{
		id: "arco-iniciante",
		name: "Arco Simples",
		slot: "weapon",
		kind: "equip",
		rarity: "comum",
		desc: "Corda que ainda canta.",
		atk: 7,
		reqLevel: 1
	},
	{
		id: "maça-iniciante",
		name: "Maça de Carvalho",
		slot: "weapon",
		kind: "equip",
		rarity: "comum",
		desc: "Pesa mais do que parece.",
		atk: 9,
		reqLevel: 1
	},
	{
		id: "tunica",
		name: "Túnica Remendada",
		slot: "armor",
		kind: "equip",
		rarity: "comum",
		desc: "Cobre o necessário.",
		def: 4,
		hp: 6
	},
	{
		id: "couro",
		name: "Gibão de Couro",
		slot: "armor",
		kind: "equip",
		rarity: "comum",
		desc: "Cheira a oficina.",
		def: 7,
		hp: 8
	},
	{
		id: "malha",
		name: "Cota de Malha",
		slot: "armor",
		kind: "equip",
		rarity: "raro",
		desc: "Elos honestos.",
		def: 14,
		hp: 16,
		reqLevel: 8
	},
	{
		id: "botas-lona",
		name: "Botas de Lona",
		slot: "boots",
		kind: "equip",
		rarity: "comum",
		desc: "Andam. É o que pedem.",
		def: 2
	},
	{
		id: "botas-couro",
		name: "Botas de Trilha",
		slot: "boots",
		kind: "equip",
		rarity: "raro",
		desc: "Não reclamam de lama.",
		def: 5,
		reqLevel: 6
	},
	{
		id: "reliquia-seixo",
		name: "Seixo de Foco",
		slot: "relic",
		kind: "equip",
		rarity: "comum",
		desc: "Cabe no bolso, cabe na cabeça.",
		mag: 5
	},
	{
		id: "reliquia-sinete",
		name: "Sinete da Mesa",
		slot: "relic",
		kind: "equip",
		rarity: "raro",
		desc: "Um voto pequeno, mas firme.",
		mag: 8,
		def: 3,
		reqLevel: 10
	},
	{
		id: "lamina-lua",
		name: "Lâmina da Lua Oca",
		slot: "weapon",
		kind: "equip",
		rarity: "epico",
		desc: "O gume não reflete — absorve.",
		atk: 28,
		mag: 12,
		reqLevel: 40
	},
	{
		id: "armadura-reitor",
		name: "Sobretudo do Reitor",
		slot: "armor",
		kind: "equip",
		rarity: "epico",
		desc: "Tecido de Lúmen, gola de lei.",
		def: 32,
		hp: 40,
		mag: 8,
		reqLevel: 40
	},
	{
		id: "botas-portal",
		name: "Botas de Umbral",
		slot: "boots",
		kind: "equip",
		rarity: "epico",
		desc: "O próximo passo às vezes chega antes.",
		def: 12,
		reqLevel: 35
	},
	{
		id: "olho-corvo",
		name: "Olho de Corvo",
		slot: "relic",
		kind: "equip",
		rarity: "lendario",
		desc: "Vê tesouros através da névoa.",
		mag: 22,
		reqLevel: 50
	},
	{
		id: "espada-ebano",
		name: "Gume de Ébano",
		slot: "weapon",
		kind: "equip",
		rarity: "lendario",
		desc: "Madeira que corta ferro.",
		atk: 48,
		mag: 12,
		reqLevel: 80
	},
	{
		id: "pao",
		name: "Pão de Valdara",
		kind: "food",
		rarity: "comum",
		desc: "Crosta honesta.",
		hunger: 28,
		hp: 8
	},
	{
		id: "carne",
		name: "Carne Assada",
		kind: "food",
		rarity: "comum",
		desc: "Ainda quente se você acreditar.",
		hunger: 45,
		hp: 14
	},
	{
		id: "racao",
		name: "Ração de Guilda",
		kind: "food",
		rarity: "raro",
		desc: "Salgada, completa, sem poesia.",
		hunger: 55,
		thirst: 15,
		hp: 10
	},
	{
		id: "agua",
		name: "Cantil",
		kind: "drink",
		rarity: "comum",
		desc: "Água que já viu estrada.",
		thirst: 35
	},
	{
		id: "vinho",
		name: "Vinho de Solstício",
		kind: "drink",
		rarity: "raro",
		desc: "Doce demais para o combate, perfeito depois.",
		thirst: 30,
		hunger: 8,
		hp: 12
	},
	{
		id: "fonte",
		name: "Frasco da Fonte de Lúmen",
		kind: "drink",
		rarity: "epico",
		desc: "A academia engarrafa clareza.",
		thirst: 60,
		hp: 24
	},
	{
		id: "gema",
		name: "Gema Bruta",
		kind: "treasure",
		rarity: "raro",
		desc: "Pesa mais que o preço.",
		mag: 0
	},
	{
		id: "moeda-antiga",
		name: "Moeda da Coroa Oca",
		kind: "treasure",
		rarity: "epico",
		desc: "Não compra pão. Compra conversa.",
		mag: 0
	},
	{
		id: "semente",
		name: "Semente do Jardim Morto",
		kind: "treasure",
		rarity: "lendario",
		desc: "Floresce para trás se plantada.",
		mag: 0
	},
	{
		id: "kit-cura",
		name: "Kit de Campo",
		kind: "misc",
		rarity: "comum",
		desc: "Ataduras e orgulho ferido.",
		hp: 22
	},
	{
		id: "elixir",
		name: "Elixir Menor",
		kind: "misc",
		rarity: "raro",
		desc: "Mana em vidro.",
		mag: 0
	}
];
var ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
var STARTER_BY_ROLE = {
	tank: {
		weapon: "maça-iniciante",
		armor: "couro",
		boots: "botas-lona",
		relic: "reliquia-seixo"
	},
	dps: {
		weapon: "espada-iniciante",
		armor: "couro",
		boots: "botas-lona",
		relic: "reliquia-seixo"
	},
	support: {
		weapon: "cajado-iniciante",
		armor: "tunica",
		boots: "botas-lona",
		relic: "reliquia-seixo"
	},
	control: {
		weapon: "cajado-iniciante",
		armor: "tunica",
		boots: "botas-lona",
		relic: "reliquia-seixo"
	}
};
var LOOT_POOL = [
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
	"moeda-antiga"
];
var BOSS_TEMPLATES = [
	{
		id: "lobo-alfa",
		name: "Lobo de Myrk",
		title: "Alfa da Clareira",
		minLevel: 8,
		hpPer: 55,
		atkPer: 3.2,
		defPer: 1.4,
		affinityId: "vento"
	},
	{
		id: "reitor",
		name: "Reitor Vael",
		title: "Torre de Lúmen",
		minLevel: 40,
		hpPer: 70,
		atkPer: 3.6,
		defPer: 2,
		affinityId: "luz"
	},
	{
		id: "wyrm",
		name: "Wyrm de Drakenspire",
		title: "Ossada Ainda Quente",
		minLevel: 50,
		hpPer: 90,
		atkPer: 4.1,
		defPer: 2.4,
		affinityId: "fogo"
	},
	{
		id: "rainha-sal",
		name: "Rainha de Sal",
		title: "Corte Afogada",
		minLevel: 60,
		hpPer: 85,
		atkPer: 3.8,
		defPer: 2.2,
		affinityId: "gelo"
	},
	{
		id: "trono",
		name: "O Trono Vazio",
		title: "Coroa Oca",
		minLevel: 80,
		hpPer: 100,
		atkPer: 4.4,
		defPer: 2.8,
		affinityId: "trevas"
	},
	{
		id: "eixo",
		name: "Guardião-Eixo",
		title: "Terras da Fenda",
		minLevel: 90,
		hpPer: 95,
		atkPer: 4.2,
		defPer: 2.6,
		affinityId: "caos"
	},
	{
		id: "gemeo",
		name: "Gêmeo Eclipse",
		title: "Eclipsera",
		minLevel: 120,
		hpPer: 110,
		atkPer: 4.8,
		defPer: 3,
		affinityId: "trevas"
	},
	{
		id: "leviathan",
		name: "Leviatã Invertido",
		title: "Mar Oco",
		minLevel: 160,
		hpPer: 120,
		atkPer: 5,
		defPer: 3.2,
		affinityId: "gelo"
	},
	{
		id: "jardineiro",
		name: "Jardineiro sem Estação",
		title: "Jardim Morto",
		minLevel: 110,
		hpPer: 88,
		atkPer: 4,
		defPer: 2.3,
		affinityId: "terra"
	},
	{
		id: "costela",
		name: "Costela Andante",
		title: "Descanso dos Titãs",
		minLevel: 140,
		hpPer: 130,
		atkPer: 4.6,
		defPer: 3.4,
		affinityId: "terra"
	},
	{
		id: "cinder",
		name: "Cinder-Warden",
		title: "Cinzas de Vhar",
		minLevel: 70,
		hpPer: 92,
		atkPer: 4.3,
		defPer: 2.1,
		affinityId: "fogo"
	},
	{
		id: "vazio",
		name: "Vazio com Nome",
		title: "Nihilum",
		minLevel: 100,
		hpPer: 105,
		atkPer: 4.5,
		defPer: 2.5,
		affinityId: "caos"
	}
];
var MOB_NAMES = [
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
	"Sombra de Corredor"
];
function makeCode() {
	const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
	let s = "";
	for (let i = 0; i < 6; i++) s += alphabet[Math.floor(Math.random() * 31)];
	return s;
}
function emptyTable(code, masterPeerId) {
	return {
		version: 1,
		code,
		masterPeerId,
		simTime: 0,
		timeScale: 1,
		slots: Array.from({ length: 10 }, (_, i) => ({
			id: i,
			occupantPeerId: null,
			occupantName: "",
			character: null
		})),
		combat: null,
		dungeon: null,
		bosses: [],
		npcs: seedNpcs(code),
		treasures: seedTreasures(code),
		portals: seedPortals(),
		guilds: [],
		chat: [],
		log: [{
			id: "l0",
			text: "A mesa foi aberta. Dez lugares, uma tela, um mestre.",
			at: 0
		}]
	};
}
function seedPortals() {
	const out = [];
	for (const c of CONTINENTS) c.portals.forEach((to, i) => {
		out.push({
			from: c.id,
			to,
			x: 8 + i * 13 % 32,
			y: 8 + i * 17 % 28,
			unlocked: c.id === "valdara" && to === "lumen",
			guardianAlive: !(c.id === "valdara" && to === "lumen"),
			guardianName: c.guardian.name,
			guardianLevel: c.guardian.level
		});
	});
	return out;
}
function seedNpcs(code) {
	const rng = rngFrom(code, 19980);
	const list = [
		{
			id: "npc-mestre-armas",
			name: "Ilda",
			title: "Mestre de Armas",
			continentId: "valdara",
			x: 22,
			y: 28,
			line: "O dummy ao norte aguenta. O portal a leste, nem tanto.",
			shop: [
				"pao",
				"agua",
				"kit-cura",
				"espada-iniciante"
			]
		},
		{
			id: "npc-cartografo",
			name: "Quill",
			title: "Cartógrafo",
			continentId: "valdara",
			x: 27,
			y: 32,
			line: "A névoa só cede a quem anda. Eu só desenho o que você pisou."
		},
		{
			id: "npc-reitora",
			name: "Arquivista Sera",
			title: "Bibliotheca",
			continentId: "lumen",
			x: 24,
			y: 20,
			line: "Guildas registram-se na ala oeste. A Torre não recebe visita sem prova.",
			shop: [
				"fonte",
				"elixir",
				"reliquia-sinete",
				"racao"
			]
		},
		{
			id: "npc-guilda",
			name: "Mestre de Registro",
			title: "Ala das Guildas",
			continentId: "lumen",
			x: 18,
			y: 24,
			line: "Um nome, um selo, uma dívida. Funde a guilda na mesa."
		},
		{
			id: "npc-portal",
			name: "Guarda-pórtico",
			title: "Jardim dos Portais",
			continentId: "lumen",
			x: 30,
			y: 22,
			line: "Cada arco tem dono. Derrote o guardião ou peça ao mestre."
		}
	];
	for (const [name, title, continentId, line] of [
		[
			"Thorn",
			"Caçador",
			"myrk",
			"A floresta cobra nomes. Não diga o seu inteiro."
		],
		[
			"Vell",
			"Estalajadeira",
			"solsticio",
			"O dia aqui não acaba. Coma mesmo assim."
		],
		[
			"Rook",
			"Contrabandista",
			"umbral",
			"Eu vendo caminhos. Você paga em silêncio."
		],
		[
			"Ash",
			"Forjador",
			"cinzas",
			"O ferro aqui já chega quente."
		],
		[
			"Nim",
			"Navegadora",
			"thalassia",
			"A maré muda as ruas. Eu mudo com ela."
		]
	]) list.push({
		id: `npc-${name.toLowerCase()}`,
		name,
		title,
		continentId,
		x: randInt(rng, 10, 38),
		y: randInt(rng, 10, 38),
		line,
		shop: rng() > .5 ? [
			"pao",
			"agua",
			pick(rng, LOOT_POOL)
		] : void 0
	});
	return list;
}
function seedTreasures(code) {
	const rng = rngFrom(code, 32421);
	const out = [];
	for (const c of CONTINENTS) {
		const n = c.academy ? 4 : 2;
		for (let i = 0; i < n; i++) out.push({
			id: `tr-${c.id}-${i}`,
			continentId: c.id,
			x: randInt(rng, 8, 40),
			y: randInt(rng, 8, 40),
			opened: false,
			loot: [pick(rng, LOOT_POOL), pick(rng, LOOT_POOL)]
		});
	}
	return out;
}
function randomMobName(seed) {
	return pick(rngFrom(seed, 2315), MOB_NAMES);
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-[opacity,transform,background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98] [&_svg]:size-4", {
	variants: {
		variant: {
			default: "bg-accent text-accent-fg hover:opacity-90",
			secondary: "bg-raised text-fg shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)]",
			ghost: "text-fg hover:bg-raised",
			outline: "text-fg shadow-[var(--shadow-border)] hover:bg-raised",
			danger: "bg-hp text-fg hover:opacity-90"
		},
		size: {
			default: "h-11 px-4",
			sm: "h-9 px-3 text-xs",
			lg: "h-12 px-5",
			icon: "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		ref,
		...props
	});
});
Button.displayName = "Button";
var Input = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
	ref,
	className: cn("flex h-11 w-full rounded-sm bg-inset px-3 text-sm text-fg shadow-[var(--shadow-border)] placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40", className),
	...props
}));
Input.displayName = "Input";
//#endregion
export { randInt as C, setStoredName as D, saveTable as E, shuffle as O, pick as S, rngFrom as T, getStoredName as _, CONTINENT_BY_ID as a, makeCode as b, ITEM_BY_ID as c, STARTER_BY_ROLE as d, START_CONTINENT as f, getPeerId as g, emptyTable as h, CONTINENTS as i, Input as l, cn as m, Button as n, HUNGER_DRAIN_PER_SEC as o, THIRST_DRAIN_PER_SEC as p, CLASS_EVO_LEVELS as r, ITEMS as s, BOSS_TEMPLATES as t, RACE_EVO_LEVELS as u, listTables as v, randomMobName as w, mulberry32 as x, loadTable as y };
