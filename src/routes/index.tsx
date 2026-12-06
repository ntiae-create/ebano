// Caos do Vazio — rota inicial do ebano.
//
// O ebano era uma mesa de RPG em tempo real; a rota "/" agora abriga o
// jogo de cartas Caos do Vazio (protótipo do Space rpg-de-cartas, portado
// para TanStack Start + React). As outras rotas do ebano (/mesa/$code e
// /api/rtc) não foram tocadas. Estado do jogo só em React (useState) e
// personagens criados em localStorage, sem auth e sem banco de dados.

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import "../lib/caos-do-vazio/game.css";
import {
  CARDS,
  EGO_NAME,
  ENEMIES,
  STARTER,
} from "../lib/caos-do-vazio/data";
import {
  AFFINITIES,
  AFFINITY_EFFECTS,
  CLASSES,
  RACES,
  TIER_LABEL,
  affinityById,
  classById,
  raceById,
  type AffinityId,
  type ClassBattleBonus,
} from "../lib/caos-do-vazio/catalog";
import {
  CUSTOM_KINDS,
  MAX_CUSTOM_CARDS,
  characterClassBonus,
  characterHpMax,
  customCardDef,
  customKindName,
  defaultCardName,
  loadCharacters,
  loadSelectedId,
  newCharacterId,
  saveCharacters,
  saveSelectedId,
  type CustomCard,
  type CustomCardKind,
  type GameCharacter,
} from "../lib/caos-do-vazio/characters";
import {
  chooseEpiphany,
  chooseReward,
  egoBlockReason,
  egoCost,
  cardBlockReason,
  endTurn,
  extraMove,
  heroDistance,
  initialState,
  moveHero,
  newCustomRun,
  newRun,
  playCard,
  resolveCard,
  typeLabel,
  useEgo,
  type RunState,
} from "../lib/caos-do-vazio/engine";
import {
  ARENAS,
  ARENA_COLS,
  ARENA_ROWS,
  ATK_RANGE,
  DEBUFF_RANGE,
  EGO_RANGE,
  ENEMY_ATK_RANGE,
  FREE_MOVE,
  arenaById,
  cardRange,
  reachableCells,
} from "../lib/caos-do-vazio/arena";
import {
  PRESETS,
  PRESET_TIERS,
  presetById,
  presetCards,
  type Preset,
} from "../lib/caos-do-vazio/presets";
import {
  affinityStagesLine,
  classProfileLine,
  generatePreset,
  raceBonusText,
  type GeneratedPreset,
} from "../lib/caos-do-vazio/generator";

export const Route = createFileRoute("/")({ component: CaosDoVazio });

type RunMode = { kind: "classic" } | { kind: "custom"; char: GameCharacter };

interface Draft {
  id: string;
  name: string;
  /** "" = ainda não escolhida na Tela 1 (Seleção). */
  raceId: string;
  /** "" = ainda não escolhida na Tela 1 (Seleção). */
  classId: string;
  /** "" = ainda não escolhida na Tela 1 (Seleção). */
  affinityId: AffinityId | "";
  cards: CustomCard[];
  /** Id do preset aplicado, ou "" (criação manual ou escolha alterada). */
  presetId: string;
}

function deckCounts(deckAll: string[], s: RunState): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of deckAll) counts[id] = (counts[id] ?? 0) + 1;
  return counts;
}

function bonusText(b: ClassBattleBonus): string {
  const parts: string[] = [];
  if (b.str > 0) parts.push(`+${b.str} de Força no início de cada batalha`);
  if (b.block > 0) parts.push(`+${b.block} de Escudo no início de cada batalha`);
  if (b.ep > 0) parts.push(`+${b.ep} de EP no início de cada batalha`);
  if (b.draw > 0) parts.push(`+${b.draw} carta no 1º turno de cada batalha`);
  return parts.length > 0 ? parts.join(" · ") : "Sem bônus inicial de batalha";
}

function emptyDraft(): Draft {
  return {
    id: newCharacterId(),
    name: "",
    raceId: "",
    classId: "",
    affinityId: "",
    cards: [],
    presetId: "",
  };
}

function draftFromChar(c: GameCharacter): Draft {
  return {
    id: c.id,
    name: c.name,
    raceId: c.raceId,
    classId: c.classId,
    affinityId: c.affinityId,
    cards: c.cards.map((card) => ({ ...card })),
    presetId: c.presetId ?? "",
  };
}

function CaosDoVazio() {
  const [s, setS] = useState<RunState>(() => initialState());
  const [deckOpen, setDeckOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [view, setView] = useState<"home" | "chars" | "create">("home");
  // Assistente de criação em 2 passos: 1 = Seleção (raça/classe/afinidade),
  // 2 = Configurações (nome + cartas). Voltar preserva o rascunho.
  const [createStep, setCreateStep] = useState<1 | 2>(1);
  const [chars, setChars] = useState<GameCharacter[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [runMode, setRunMode] = useState<RunMode>({ kind: "classic" });
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [raceFilter, setRaceFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  // Arena escolhida para a corrida (lista do Platis, vale para o modo
  // clássico e para os personagens criados).
  const [arenaId, setArenaId] = useState("basic");
  const [newCardName, setNewCardName] = useState("");
  const [newCardKind, setNewCardKind] = useState<CustomCardKind>("atk");
  const [newCardCost, setNewCardCost] = useState(1);

  useEffect(() => {
    setChars(loadCharacters());
    setSelectedId(loadSelectedId());
  }, []);

  const persistChars = (next: GameCharacter[]) => {
    setChars(next);
    saveCharacters(next);
  };

  const startClassic = () => {
    setRunMode({ kind: "classic" });
    setS(newRun(arenaId));
    setDeckOpen(false);
  };

  const startCustom = (char: GameCharacter) => {
    const run = newCustomRun(char, arenaId);
    if (!run) return;
    setRunMode({ kind: "custom", char });
    setSelectedId(char.id);
    saveSelectedId(char.id);
    setS(run);
    setDeckOpen(false);
  };

  const restart = () => {
    if (runMode.kind === "custom") startCustom(runMode.char);
    else startClassic();
  };

  const backToMenu = () => {
    setS(initialState());
    setView("home");
    setDeckOpen(false);
  };

  const openCreate = (char?: GameCharacter) => {
    setDraft(char ? draftFromChar(char) : emptyDraft());
    setCreateStep(1);
    setRaceFilter("");
    setClassFilter("");
    setNewCardName("");
    setNewCardKind("atk");
    setNewCardCost(1);
    setView("create");
  };

  // Escolher um preset preenche raça, classe, afinidade e as 7 cartas
  // dele — e o jogador ainda pode editar tudo (trocar cartas, mudar
  // nome) antes de salvar, como na criação manual.
  const applyPreset = (preset: Preset) => {
    setDraft({
      ...draft,
      raceId: preset.raceId,
      classId: preset.classId,
      affinityId: preset.affinityId,
      cards: presetCards(preset),
      presetId: preset.id,
    });
  };

  // Preset gerado pelo modelo (classe + raça + afinidade): preenche as
  // 7 cartas geradas — e o jogador ainda pode editar tudo antes de
  // salvar, como nos presets fixos. Fica na Tela 1, não avança sozinho.
  // Sem raça, classe e afinidade escolhidas, não há o que gerar (null).
  const generated: GeneratedPreset | null =
    draft.raceId !== "" && draft.classId !== "" && draft.affinityId !== ""
      ? generatePreset(draft.raceId, draft.classId, draft.affinityId)
      : null;

  // Casas que o herói alcança com o movimento grátis que ainda resta
  // neste turno (só existe na batalha).
  const reachSet = new Set(
    s.screen === "battle" && s.enemy
      ? reachableCells(s.heroPos, s.moveLeft, s.enemyPos).map(
          (p) => `${p.x},${p.y}`,
        )
      : [],
  );

  const applyGenerated = () => {
    if (!generated) return;
    setDraft({ ...draft, cards: generated.cards, presetId: "" });
  };

  const saveDraft = () => {
    const name = draft.name.trim();
    // A Tela 2 só é alcançável com afinidade escolhida na Tela 1;
    // o guarda aqui só existe para o TypeScript estreitar o tipo.
    if (!name || !draft.affinityId || draft.cards.length < 1) return;
    const char: GameCharacter = {
      id: draft.id,
      name,
      raceId: draft.raceId,
      classId: draft.classId,
      affinityId: draft.affinityId,
      cards: draft.cards,
      createdAt: Date.now(),
      presetId: draft.presetId || undefined,
    };
    const next = chars.some((c) => c.id === char.id)
      ? chars.map((c) => (c.id === char.id ? char : c))
      : [...chars, char];
    persistChars(next);
    setView("chars");
  };

  const deleteChar = (id: string) => {
    if (!window.confirm("Apagar este personagem? As cartas criadas vão junto.")) return;
    persistChars(chars.filter((c) => c.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
      saveSelectedId(null);
    }
  };

  const addCardToDraft = () => {
    if (draft.cards.length >= MAX_CUSTOM_CARDS) return;
    const n = draft.cards.length + 1;
    const name = newCardName.trim() || defaultCardName(newCardKind, n);
    const card: CustomCard = {
      id: `c${n - 1}_${Date.now().toString(36)}`,
      name,
      kind: newCardKind,
      cost: newCardCost,
    };
    setDraft({ ...draft, cards: [...draft.cards, card] });
    setNewCardName("");
  };

  const removeCardFromDraft = (id: string) => {
    setDraft({ ...draft, cards: draft.cards.filter((c) => c.id !== id) });
  };

  const draftRace = raceById(draft.raceId);
  const draftClass = classById(draft.classId);
  const draftAffinity = affinityById(draft.affinityId);
  // Na Tela 1 a afinidade ainda pode estar sem escolher; a prévia das
  // cartas (Tela 2) usa "fogo" como substituto até lá. A Tela 2 só é
  // alcançável com afinidade escolhida, então o substituto nunca vaza.
  const draftAffinityId: AffinityId = draft.affinityId || "fogo";
  const draftAsChar: GameCharacter = {
    id: draft.id,
    name: draft.name,
    raceId: draft.raceId,
    classId: draft.classId,
    affinityId: draftAffinityId,
    cards: draft.cards,
    createdAt: 0,
  };
  const draftHp = characterHpMax(draftAsChar);
  const draftBonus = bonusText(characterClassBonus(draftAsChar));
  const previewCard: CustomCard = {
    id: "preview",
    name: newCardName.trim() || defaultCardName(newCardKind, draft.cards.length + 1),
    kind: newCardKind,
    cost: newCardCost,
  };
  const previewDef = customCardDef(previewCard, draftAffinityId);
  // Tela 1 só deixa avançar com raça + classe + afinidade escolhidas.
  const canContinue =
    draft.raceId !== "" && draft.classId !== "" && draft.affinityId !== "";
  const missingSelection = [
    draft.raceId === "" ? "raça" : "",
    draft.classId === "" ? "classe" : "",
    draft.affinityId === "" ? "afinidade" : "",
  ].filter(Boolean);

  const filteredRaces = RACES.filter((r) =>
    r.name.toLowerCase().includes(raceFilter.trim().toLowerCase()),
  );
  const filteredClasses = CLASSES.filter((c) =>
    `${c.name} ${c.primary} ${c.passive}`.toLowerCase().includes(classFilter.trim().toLowerCase()),
  );

  return (
    <div className="cdv">
      <div className="cdv-wrap">
        {s.screen === "intro" && view === "home" && (
          <section className="cdv-login">
            <div className="cdv-login-art" aria-hidden="true">
              ⚔️
            </div>
            <h1>Caos do Vazio</h1>
            <p className="cdv-login-tag">
              Um RPG de cartas no estilo roguelike de baralho.
            </p>
            <div className="cdv-login-btns">
              <button
                className="cdv-btn cdv-primary cdv-big"
                onClick={() => setView("chars")}
              >
                Jogar
              </button>
              <button
                className="cdv-btn cdv-teal cdv-big"
                onClick={() => openCreate()}
              >
                Criar personagem
              </button>
            </div>
            <button
              className="cdv-login-help"
              onClick={() => setHowToOpen(true)}
            >
              Como joga?
            </button>
          </section>
        )}

        {s.screen === "intro" && view === "chars" && (
          <section>
            <div className="cdv-backrow">
              <button
                className="cdv-btn cdv-small"
                onClick={() => setView("home")}
              >
                ← Voltar
              </button>
              <button
                className="cdv-btn cdv-small"
                onClick={() => setHowToOpen(true)}
              >
                Como joga?
              </button>
            </div>

            <div className="cdv-panel" style={{ marginTop: 12 }}>
              <h2>Jogar</h2>
              <label className="cdv-field">
                <span>Arena da corrida — igual à do Platis (grid 16×12)</span>
                <select
                  className="cdv-input"
                  value={arenaId}
                  onChange={(e) => setArenaId(e.target.value)}
                >
                  {ARENAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.emoji} {a.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="cdv-note">
                Na batalha você se move no grid e o alcance das cartas conta:
                ATK alcança {ATK_RANGE} casas, debuff {DEBUFF_RANGE} e a Ego
                Skill {EGO_RANGE}.
              </p>
              <button className="cdv-btn cdv-primary cdv-big" onClick={startClassic}>
                Entrar na arena — Cavaleiro do Vazio
              </button>
              <button
                className="cdv-btn cdv-teal cdv-big"
                style={{ marginTop: 8 }}
                onClick={() => openCreate()}
              >
                + Criar personagem
              </button>
            </div>

            <div className="cdv-panel" style={{ marginTop: 14 }}>
              <h2>Meus personagens</h2>
              {chars.length === 0 ? (
                <p>
                  Nenhum personagem criado ainda. Crie um com raça, classe e
                  afinidade do Platis e monte as cartas dele — até 7, do tipo
                  que você escolher (ATK, buff, debuff, heal, defesa ou
                  compra). Personagens ficam salvos neste navegador.
                </p>
              ) : (
                <div className="cdv-charlist">
                  {chars.map((char) => {
                    const race = raceById(char.raceId);
                    const cls = classById(char.classId);
                    const aff = affinityById(char.affinityId);
                    const bonus = characterClassBonus(char);
                    return (
                      <div className="cdv-char" key={char.id}>
                        <div className="cdv-char-head">
                          <b>{char.name}</b>
                          <span className="cdv-chip">
                            {race?.name ?? "?"} · {cls?.name ?? "?"} ·{" "}
                            {aff ? `${aff.symbol} ${aff.name}` : "?"}
                          </span>
                          {char.presetId && presetById(char.presetId) && (
                            <span className="cdv-chip">
                              Preset: {presetById(char.presetId)?.name}
                            </span>
                          )}
                        </div>
                        <p>
                          {characterHpMax(char)} de HP · {bonusText(bonus)}
                          <br />
                          <small>
                            Passiva de raça: <b>{race?.passive}</b> · Passiva
                            de classe: <b>{cls?.passive}</b> (só texto, por
                            enquanto)
                          </small>
                          <br />
                          <small>
                            Efeito: {classProfileLine(char.classId)} · Status:{" "}
                            {raceBonusText(char.raceId)} · Afinidade:{" "}
                            {affinityStagesLine(char.affinityId)}
                          </small>
                        </p>
                        <div className="cdv-decklist">
                          {char.cards.map((card) => {
                            const def = customCardDef(card, char.affinityId);
                            return (
                              <span className="cdv-chip" key={card.id}>
                                {card.name}{" "}
                                <small>
                                  · {customKindName(card.kind)} · {card.cost} PA
                                  {card.kind === "atk" ? ` · ${def.elem}` : ""}
                                </small>
                              </span>
                            );
                          })}
                        </div>
                        <div className="cdv-char-actions">
                          <button
                            className="cdv-btn cdv-primary cdv-small"
                            disabled={char.cards.length < 1}
                            onClick={() => startCustom(char)}
                          >
                            Jogar com {char.name}
                          </button>
                          <button
                            className="cdv-btn cdv-small"
                            onClick={() => openCreate(char)}
                          >
                            Editar
                          </button>
                          <button
                            className="cdv-btn cdv-small"
                            onClick={() => deleteChar(char.id)}
                          >
                            Apagar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {s.screen === "intro" && view === "create" && (
          <section>
            <div className="cdv-steps" aria-label="Passos da criação de personagem">
              <span className={"cdv-step" + (createStep === 1 ? " cdv-active" : " cdv-done")}>
                1 · Seleção
              </span>
              <span className="cdv-step-sep" aria-hidden="true">→</span>
              <span className={"cdv-step" + (createStep === 2 ? " cdv-active" : "")}>
                2 · Configurações
              </span>
            </div>

            {createStep === 1 && (
              <>
            <div className="cdv-panel">
              <h2>{chars.some((c) => c.id === draft.id) ? "Editar personagem" : "Criar personagem"} — Passo 1 de 2: Seleção</h2>
              <p>
                Escolha a raça, a classe e a afinidade do catálogo do Platis.
                Na próxima tela você dá o nome e cria as cartas.
              </p>

              <h3>Presets — raça + classe + baralho pronto</h3>
              <p>
                Comece de um preset para preencher raça, classe, afinidade e
                as 7 cartas de uma vez — na próxima tela dá para editar tudo.
                Ou escolha tudo à mão, logo abaixo.
              </p>
              {PRESET_TIERS.map(({ tier, label }) => (
                <div key={tier}>
                  <p className="cdv-preset-tier">
                    <b>{label}</b>
                  </p>
                  <div className="cdv-picklist">
                    {PRESETS.filter((p) => p.tier === tier).map((p) => {
                      const race = raceById(p.raceId);
                      const cls = classById(p.classId);
                      const aff = affinityById(p.affinityId);
                      return (
                        <button
                          key={p.id}
                          className={
                            "cdv-pick" +
                            (draft.presetId === p.id ? " cdv-picked" : "")
                          }
                          onClick={() => applyPreset(p)}
                        >
                          <b>{p.name}</b>{" "}
                          <small>
                            · {race?.name} · {cls?.name} ·{" "}
                            {aff ? `${aff.symbol} ${aff.name}` : ""}
                          </small>
                          <span>{p.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {draft.presetId && presetById(draft.presetId) && (
                <p className="cdv-note">
                  Preset aplicado: <b>{presetById(draft.presetId)?.name}</b>{" "}
                  — as 7 cartas dele já estão na próxima tela, e você pode
                  editar tudo. Se trocar raça, classe ou afinidade à mão, o
                  preset deixa de valer.
                </p>
              )}

              <h3>Raça — {draftRace ? `${draftRace.name} (${TIER_LABEL[draftRace.tier]})` : "nenhuma escolhida"}</h3>
              <input
                className="cdv-input"
                value={raceFilter}
                placeholder="Buscar raça..."
                onChange={(e) => setRaceFilter(e.target.value)}
              />
              <div className="cdv-picklist">
                {filteredRaces.map((r) => (
                  <button
                    key={r.id}
                    className={"cdv-pick" + (draft.raceId === r.id ? " cdv-picked" : "")}
                    onClick={() => setDraft({ ...draft, raceId: r.id, presetId: "" })}
                  >
                    <b>{r.name}</b> <small>· {TIER_LABEL[r.tier]}</small>
                    <span>
                      Passiva: {r.passive} — {r.desc}
                    </span>
                  </button>
                ))}
                {filteredRaces.length === 0 && <p>Nenhuma raça com esse nome.</p>}
              </div>
              {draftRace && (
                <p className="cdv-note">
                  HP inicial: <b>{draftHp}</b> (72 base + bônus do tier{" "}
                  {TIER_LABEL[draftRace.tier]}).
                </p>
              )}

              <h3>Classe — {draftClass ? `${draftClass.name} (atributo: ${draftClass.primary})` : "nenhuma escolhida"}</h3>
              <input
                className="cdv-input"
                value={classFilter}
                placeholder="Buscar classe ou atributo (ATK, DEF, INT...)"
                onChange={(e) => setClassFilter(e.target.value)}
              />
              <div className="cdv-picklist">
                {filteredClasses.map((c) => (
                  <button
                    key={c.id}
                    className={"cdv-pick" + (draft.classId === c.id ? " cdv-picked" : "")}
                    onClick={() => setDraft({ ...draft, classId: c.id, presetId: "" })}
                  >
                    <b>{c.name}</b> <small>· {c.primary}</small>
                    <span>
                      Passiva: {c.passive} — {c.desc}
                    </span>
                  </button>
                ))}
                {filteredClasses.length === 0 && <p>Nenhuma classe com esse nome.</p>}
              </div>
              {draftClass && (
                <p className="cdv-note">Bônus de classe: <b>{draftBonus}</b></p>
              )}

              <h3>Afinidade</h3>
              <div className="cdv-affgrid">
                {AFFINITIES.map((a) => (
                  <button
                    key={a.id}
                    className={"cdv-pick" + (draft.affinityId === a.id ? " cdv-picked" : "")}
                    onClick={() => setDraft({ ...draft, affinityId: a.id, presetId: "" })}
                  >
                    <b>
                      {a.symbol} {a.name}
                    </b>
                    <span>
                      Efeitos: {AFFINITY_EFFECTS[a.id].join(" → ")}
                    </span>
                  </button>
                ))}
              </div>
              {draftAffinity && (
                <p className="cdv-note">
                  Cartas de ATK deste personagem usam o elemento{" "}
                  <b>{draftAffinity.name}</b>.
                </p>
              )}
            </div>

            {generated && draftRace && draftClass && draftAffinity && (
              <div className="cdv-panel cdv-genpanel" style={{ marginTop: 14 }}>
                <h2>Preset gerado — classe + raça + afinidade</h2>
                <p>
                  <b>Efeito ({draftClass.name}):</b> {generated.profileName}{" "}
                  — {generated.profileDesc}
                  <br />
                  <b>Status ({draftRace.name}):</b> {generated.statusLine}
                  <br />
                  <b>Afinidade ({draftAffinity.name}):</b>{" "}
                  {generated.affinityLine}
                </p>
                <div className="cdv-decklist">
                  {generated.cards.map((card) => {
                    const def = customCardDef(card, draftAffinityId);
                    return (
                      <span className="cdv-chip" key={card.id}>
                        {card.name}{" "}
                        <small>
                          · {customKindName(card.kind)} · {card.cost} PA
                        </small>
                      </span>
                    );
                  })}
                </div>
                <div className="cdv-formrow" style={{ marginTop: 12 }}>
                  <button
                    className="cdv-btn cdv-teal"
                    onClick={applyGenerated}
                  >
                    Usar este baralho
                  </button>
                </div>
                <p className="cdv-note">
                  As 7 cartas vão para a próxima tela e podem ser editadas
                  antes de salvar. Cartas de debuff aplicam o efeito da
                  afinidade ({generated.affinityLine}).
                </p>
              </div>
            )}

            {canContinue && draftRace && draftClass && draftAffinity ? (
              <div className="cdv-panel cdv-summary" style={{ marginTop: 14 }}>
                <h2>Resumo da seleção</h2>
                <p>
                  <b>{draftRace.name}</b> · Passiva: <b>{draftRace.passive}</b> — {draftRace.desc}
                  <br />
                  <b>{draftClass.name}</b> · Passiva: <b>{draftClass.passive}</b> — {draftClass.desc}
                  <br />
                  <b>{draftAffinity.symbol} {draftAffinity.name}</b> · Efeitos:{" "}
                  {AFFINITY_EFFECTS[draftAffinity.id].join(" → ")} · Cartas de ATK
                  usam o elemento <b>{draftAffinity.name}</b>
                  <br />
                  HP inicial: <b>{draftHp}</b> · Bônus de classe: <b>{draftBonus}</b>
                </p>
              </div>
            ) : (
              <p className="cdv-note">
                Falta escolher: <b>{missingSelection.join(" · ")}</b>.
              </p>
            )}
            <div className="cdv-formrow" style={{ marginTop: 14 }}>
              <button
                className="cdv-btn cdv-primary cdv-big"
                disabled={!canContinue}
                onClick={() => setCreateStep(2)}
              >
                Continuar →
              </button>
              <button className="cdv-btn" onClick={() => setView("chars")}>
                Cancelar
              </button>
            </div>
              </>
            )}

            {createStep === 2 && (
              <>
            <div className="cdv-panel">
              <h2>Passo 2 de 2: Configurações</h2>
              <p>
                Dê um nome ao personagem e crie as cartas dele. O baralho da
                corrida será só as cartas que você criar — e você compra 2
                por turno.
              </p>
              <p className="cdv-note">
                {draftRace?.name} · {draftClass?.name} ·{" "}
                {draftAffinity ? `${draftAffinity.symbol} ${draftAffinity.name}` : ""}{" "}
                — HP {draftHp} · {draftBonus}
              </p>
              {draft.presetId && presetById(draft.presetId) && (
                <p className="cdv-note">
                  Preset: <b>{presetById(draft.presetId)?.name}</b> — as
                  cartas abaixo já vêm prontas; edite à vontade antes de
                  salvar.
                </p>
              )}
              <label className="cdv-field">
                <span>Nome do personagem</span>
                <input
                  className="cdv-input"
                  value={draft.name}
                  maxLength={30}
                  placeholder="Ex.: Ayles"
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
            </div>

            <div className="cdv-panel" style={{ marginTop: 14 }}>
              <h2>Cartas do personagem — {draft.cards.length}/7</h2>
              <p>
                Escolha o tipo, o custo e o nome de cada carta. Sem ao menos
                1 carta, não dá para entrar na corrida.
              </p>
              <div className="cdv-kindrow">
                {CUSTOM_KINDS.map((k) => (
                  <button
                    key={k.id}
                    className={"cdv-pick" + (newCardKind === k.id ? " cdv-picked" : "")}
                    onClick={() => {
                      setNewCardKind(k.id);
                      if (k.id === "compra") setNewCardCost(0);
                      else if (newCardCost === 0) setNewCardCost(1);
                    }}
                    title={k.desc}
                  >
                    <b>{k.name}</b>
                    <span>{k.desc}</span>
                  </button>
                ))}
              </div>
              <div className="cdv-formrow">
                <label className="cdv-field" style={{ flex: 2 }}>
                  <span>Nome da carta</span>
                  <input
                    className="cdv-input"
                    value={newCardName}
                    maxLength={30}
                    placeholder={defaultCardName(newCardKind, draft.cards.length + 1)}
                    onChange={(e) => setNewCardName(e.target.value)}
                  />
                </label>
                <label className="cdv-field" style={{ flex: 1 }}>
                  <span>Custo (PA)</span>
                  <select
                    className="cdv-input"
                    value={newCardCost}
                    onChange={(e) => setNewCardCost(Number(e.target.value))}
                  >
                    {newCardKind === "compra" && <option value={0}>0 PA</option>}
                    <option value={1}>1 PA</option>
                    <option value={2}>2 PA</option>
                  </select>
                </label>
                <button
                  className="cdv-btn cdv-teal"
                  disabled={draft.cards.length >= MAX_CUSTOM_CARDS}
                  onClick={addCardToDraft}
                >
                  + Adicionar carta
                </button>
              </div>
              <p className="cdv-note">
                Prévia: <b>{previewDef.name}</b> — {previewDef.desc}{" "}
                {previewDef.elem !== "—" ? `(Elemento: ${previewDef.elem})` : ""}
              </p>
              <div className="cdv-decklist">
                {draft.cards.map((card) => {
                  const def = customCardDef(card, draftAffinityId);
                  return (
                    <span className="cdv-chip cdv-chipcard" key={card.id}>
                      {card.name}{" "}
                      <small>
                        · {customKindName(card.kind)} · {card.cost} PA — {def.desc}
                      </small>
                      <button
                        className="cdv-x"
                        aria-label={`Remover ${card.name}`}
                        onClick={() => removeCardFromDraft(card.id)}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
                {draft.cards.length === 0 && (
                  <p style={{ color: "var(--cdv-muted)" }}>
                    Nenhuma carta criada ainda.
                  </p>
                )}
              </div>
              <div className="cdv-formrow" style={{ marginTop: 14 }}>
                <button className="cdv-btn" onClick={() => setCreateStep(1)}>
                  ← Voltar
                </button>
                <button
                  className="cdv-btn cdv-primary cdv-big"
                  disabled={!draft.name.trim() || draft.cards.length < 1}
                  onClick={saveDraft}
                >
                  Salvar personagem
                </button>
                <button className="cdv-btn" onClick={() => setView("chars")}>
                  Cancelar
                </button>
              </div>
              {(!draft.name.trim() || draft.cards.length < 1) && (
                <p className="cdv-note">
                  Falta: {!draft.name.trim() ? "nome do personagem" : ""}
                  {!draft.name.trim() && draft.cards.length < 1 ? " e " : ""}
                  {draft.cards.length < 1 ? "ao menos 1 carta" : ""}.
                </p>
              )}
            </div>
              </>
            )}
          </section>
        )}

        {s.screen === "battle" && s.enemy && (
          <section>
            <div className="cdv-topbar">
              <div className="cdv-stage">
                {s.heroName}
                {s.heroTitle ? ` — ${s.heroTitle}` : ""} · Batalha {s.stage + 1} de {ENEMIES.length}
                {s.enemy.boss ? " — CHEFE" : ""} · Turno {s.turn}
              </div>
              <div className="cdv-actions">
                <button
                  className="cdv-btn cdv-small"
                  onClick={() => setDeckOpen(true)}
                >
                  Ver baralho ({s.deckAll.length})
                </button>
                <button
                  className="cdv-btn cdv-small"
                  onClick={() => setHowToOpen(true)}
                >
                  Como joga?
                </button>
                <button className="cdv-btn cdv-small" onClick={restart}>
                  Recomeçar corrida
                </button>
                <button className="cdv-btn cdv-small" onClick={backToMenu}>
                  Menu
                </button>
              </div>
            </div>

            {runMode.kind === "custom" && (
              <p className="cdv-note">
                Efeito: {classProfileLine(runMode.char.classId)} · Status:{" "}
                {raceBonusText(runMode.char.raceId)} · Afinidade:{" "}
                {affinityStagesLine(runMode.char.affinityId)}
              </p>
            )}

            <div className={`cdv-enemy cdv-enemy--${s.enemy.art}`}>
              <div className="cdv-enemy-art" aria-hidden="true">
                {s.enemy.emoji}
              </div>
              {s.floatDmg && (
                <div
                  key={s.floatDmg.key}
                  className="cdv-floatdmg cdv-show"
                >
                  {s.floatDmg.text}
                </div>
              )}
              <div className="cdv-info">
                <div className="cdv-name">
                  <span>{s.enemy.name}</span>{" "}
                  <span
                    className={
                      "cdv-intent" +
                      (s.enemy.broken
                        ? ""
                        : s.enemy.intent.kind === "guard"
                          ? " cdv-guard"
                          : s.enemy.intent.kind === "buff"
                            ? " cdv-buff"
                            : "")
                    }
                  >
                    {s.enemy.broken
                      ? "QUEBRADO — perde o turno"
                      : s.enemy.intent.kind === "atk"
                        ? `Vai atacar por ${s.enemy.intent.dmg}`
                        : s.enemy.intent.kind === "guard"
                          ? "Vai se proteger (+8 Tenacidade)"
                          : "Vai canalizar (+3 de dano)"}
                  </span>
                </div>
                <div className="cdv-barlabel">
                  <span>HP</span>
                  <span>
                    {Math.max(0, s.enemy.hp)} / {s.enemy.hpMax}
                  </span>
                </div>
                <div className="cdv-bar cdv-hp">
                  <i
                    style={{
                      width: `${Math.max(0, (s.enemy.hp / s.enemy.hpMax) * 100)}%`,
                    }}
                  />
                </div>
                <div className="cdv-barlabel">
                  <span>Tenacidade</span>
                  <span>
                    {s.enemy.ten} / {s.enemy.tenMax}
                  </span>
                </div>
                <div className="cdv-bar cdv-ten">
                  <i
                    style={{
                      width: `${(s.enemy.ten / s.enemy.tenMax) * 100}%`,
                    }}
                  />
                </div>
                <div className="cdv-statusrow">
                  <span className="cdv-st">Fraqueza: {s.enemy.weak}</span>
                  {s.enemy.broken && (
                    <span className="cdv-st cdv-broken">QUEBRADO</span>
                  )}
                  {s.enemy.burnTurns > 0 && (
                    <span className="cdv-st">
                      {s.enemy.burnName} {s.enemy.burn} ({s.enemy.burnTurns})
                    </span>
                  )}
                  {s.enemy.intentBuff > 0 && (
                    <span className="cdv-st">
                      Dano +{s.enemy.intentBuff}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Arena do Platis: grid 16×12 com movimento e alcance. */}
            <div className="cdv-arena">
              <div className="cdv-arena-head">
                <b>
                  {arenaById(s.arenaId).emoji} {arenaById(s.arenaId).name} ·
                  16 × 12
                </b>
                <span>
                  Distância: <b>{heroDistance(s)} casas</b> · ATK{" "}
                  {ATK_RANGE} · Debuff {DEBUFF_RANGE} · Ego {EGO_RANGE} ·
                  Inimigo ataca a {ENEMY_ATK_RANGE}
                </span>
              </div>
              <div
                className="cdv-grid"
                style={{ background: arenaById(s.arenaId).bg }}
                role="grid"
                aria-label="Arena 16 por 12"
              >
                {Array.from({ length: ARENA_ROWS }, (_, y) =>
                  Array.from({ length: ARENA_COLS }, (_, x) => {
                    const isHero = s.heroPos.x === x && s.heroPos.y === y;
                    const isEnemy =
                      s.enemyPos.x === x && s.enemyPos.y === y;
                    const reach = reachSet.has(`${x},${y}`);
                    return (
                      <button
                        key={`${x}-${y}`}
                        className={
                          "cdv-cell" +
                          (isHero ? " cdv-hero-cell" : "") +
                          (isEnemy ? " cdv-enemy-cell" : "") +
                          (reach ? " cdv-reach" : "")
                        }
                        disabled={!reach}
                        aria-label={
                          isHero
                            ? "Você"
                            : isEnemy
                              ? (s.enemy?.name ?? "Inimigo")
                              : reach
                                ? `Mover para a casa ${x + 1}, ${y + 1}`
                                : `Casa ${x + 1}, ${y + 1}`
                        }
                        onClick={() => setS(moveHero(s, x, y))}
                      >
                        {isHero ? "⚔️" : isEnemy ? (s.enemy?.emoji ?? "") : ""}
                      </button>
                    );
                  }),
                )}
              </div>
              <div className="cdv-arena-foot">
                <span>
                  Movimento grátis: <b>{s.moveLeft} casas</b> neste turno —
                  clique numa casa destacada para andar.
                </span>
                <button
                  className="cdv-btn cdv-small"
                  disabled={s.extraMoveUsed || s.ap < 1}
                  onClick={() => setS(extraMove(s))}
                >
                  Mover de novo — 1 PA
                </button>
              </div>
            </div>

            <div className="cdv-playerbar">
              <div className="cdv-prow">
                <div className="cdv-pstats">
                  <span className="cdv-stat">
                    ❤ HP{" "}
                    <b>
                      {s.hp}/{s.hpMax}
                    </b>
                  </span>
                  <span className="cdv-stat">
                    🛡 Escudo <b>{s.block}</b>
                  </span>
                  <span className="cdv-stat">
                    Força <b>{s.str}</b>
                  </span>
                </div>
                <div className="cdv-aprow" aria-label="Pontos de ação">
                  <span className="cdv-stat" style={{ marginRight: 2 }}>
                    PA
                  </span>
                  {Array.from({ length: Math.max(3, s.ap) }, (_, i) => (
                    <span
                      key={i}
                      className={"cdv-ap" + (i < s.ap ? " cdv-on" : "")}
                    >
                      ◆
                    </span>
                  ))}
                </div>
              </div>
              <div className="cdv-prow" style={{ marginTop: 9, gap: 10 }}>
                <span className="cdv-stat" style={{ minWidth: 86 }}>
                  HP
                </span>
                <div className="cdv-pbar cdv-hp">
                  <i style={{ width: `${(s.hp / s.hpMax) * 100}%` }} />
                </div>
              </div>
              <div className="cdv-prow" style={{ marginTop: 6, gap: 10 }}>
                <span className="cdv-stat" style={{ minWidth: 86 }}>
                  EP (Ego) <b>{s.ep}/100</b>
                </span>
                <div className="cdv-pbar cdv-ep">
                  <i style={{ width: `${s.ep}%` }} />
                </div>
                <button
                  className={
                    "cdv-ego-btn" +
                    (egoBlockReason(s) === "" ? " cdv-ready" : "")
                  }
                  disabled={egoBlockReason(s) !== ""}
                  title={egoBlockReason(s) || undefined}
                  onClick={() => setS(useEgo(s))}
                >
                  Ego Skill — {EGO_NAME} ({egoCost(s)} EP)
                </button>
              </div>
              {s.ep >= egoCost(s) && egoBlockReason(s) !== "" && (
                <p className="cdv-note" style={{ margin: "6px 0 0" }}>
                  Ego Skill {egoBlockReason(s)} — aproxime-se no grid.
                </p>
              )}
              <div className="cdv-controls">
                <button
                  className="cdv-btn cdv-teal"
                  onClick={() => setS(endTurn(s))}
                >
                  Encerrar turno
                </button>
                <button
                  className="cdv-btn"
                  onClick={() => setDeckOpen(true)}
                >
                  <span>
                    Compra {s.drawPile.length} · Descarte {s.discard.length} ·
                    Exílio {s.exhaust.length}
                  </span>
                </button>
              </div>
            </div>

            <div className="cdv-handhead">
              <h2>Sua mão</h2>
              <span>
                {s.hand.length} carta(s) na mão · compra {s.drawPerTurn} por turno · mão máxima 10
              </span>
            </div>
            <div className="cdv-hand">
              {s.hand.length === 0 && (
                <p style={{ color: "var(--cdv-muted)" }}>
                  Sem cartas na mão — encerre o turno para comprar.
                </p>
              )}
              {s.hand.map((id, idx) => {
                const c = resolveCard(s, id);
                if (!c) return null;
                const blockReason = cardBlockReason(s, c);
                const range = cardRange(c);
                return (
                  <button
                    key={`${id}-${idx}`}
                    className={`cdv-card cdv-${c.type}`}
                    disabled={blockReason !== ""}
                    title={blockReason || undefined}
                    onClick={() => setS(playCard(s, idx))}
                  >
                    <span className="cdv-cost">{c.cost}</span>
                    <span className="cdv-type">{typeLabel(c.type)}</span>
                    <span className="cdv-cname">{c.name}</span>
                    <span className="cdv-cdesc">{c.desc}</span>
                    {c.exhaust && (
                      <span className="cdv-exh">Exila após usar</span>
                    )}
                    {range !== null && (
                      <span className="cdv-range">
                        Alcance: {range} casas
                      </span>
                    )}
                    {blockReason && (
                      <span className="cdv-blocked">{blockReason}</span>
                    )}
                    <span className="cdv-elem">Elemento: {c.elem}</span>
                  </button>
                );
              })}
            </div>

            <div className="cdv-log">
              <h3>Registro da batalha</h3>
              <ul>
                {s.log.map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {s.screen === "end" && (
          <section>
            <div
              className="cdv-panel cdv-center"
              style={{ marginTop: 26, padding: "30px 20px" }}
            >
              <div className="cdv-bigemoji">{s.won ? "🏆" : "💀"}</div>
              <h2 style={{ fontSize: 26 }}>
                {s.won ? "O Vazio recuou — por enquanto" : "O Caos te engoliu"}
              </h2>
              <p>{s.endText}</p>
              <button
                className="cdv-btn cdv-primary cdv-big"
                style={{ maxWidth: 340, margin: "12px auto 0" }}
                onClick={restart}
              >
                Jogar outra corrida
              </button>
              <button
                className="cdv-btn cdv-big"
                style={{ maxWidth: 340, margin: "8px auto 0" }}
                onClick={backToMenu}
              >
                Voltar ao menu
              </button>
            </div>
          </section>
        )}

        <footer>
          Caos do Vazio — RPG de cartas jogável, feito separado do Platis
          para juntar os dois depois.
        </footer>
      </div>

      {s.epiphanyChoices && (
        <div className="cdv-scrim">
          <div className="cdv-modal">
            <h2>✦ Epifania</h2>
            <p className="cdv-sub">
              A quebra revelou um caminho novo. Escolha um aprimoramento —
              vale pelo resto da corrida.
            </p>
            <div className="cdv-choices">
              {s.epiphanyChoices.map((ep) => (
                <button
                  key={ep.id}
                  className="cdv-choice"
                  onClick={() => setS(chooseEpiphany(s, ep.id))}
                >
                  <h3>{ep.name}</h3>
                  <p>{ep.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {s.rewardChoices && (
        <div className="cdv-scrim">
          <div className="cdv-modal cdv-reward">
            <h2>Vitória — escolha 1 carta</h2>
            <p className="cdv-sub">
              A carta entra no seu baralho para o resto da corrida. Você
              também recupera <b>12 de HP</b>.
            </p>
            <div className="cdv-choices">
              {s.rewardChoices.map((id) => {
                const c = resolveCard(s, id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    className={`cdv-card cdv-${c.type}`}
                    onClick={() => setS(chooseReward(s, id))}
                  >
                    <span className="cdv-cost">{c.cost}</span>
                    <span className="cdv-type">{typeLabel(c.type)}</span>
                    <span className="cdv-cname">{c.name}</span>
                    <span className="cdv-cdesc">{c.desc}</span>
                    {c.exhaust && (
                      <span className="cdv-exh">Exila após usar</span>
                    )}
                    <span className="cdv-elem">Elemento: {c.elem}</span>
                  </button>
                );
              })}
            </div>
            <button
              className="cdv-btn"
              style={{ marginTop: 12, width: "100%" }}
              onClick={() => setS(chooseReward(s, null))}
            >
              Pular — só recuperar o HP
            </button>
          </div>
        </div>
      )}

      {howToOpen && (
        <div className="cdv-scrim">
          <div className="cdv-modal cdv-howto">
            <h2>Como joga</h2>
            <ul>
              <li>
                <b>Turno:</b> você começa com <b>3 PA</b> e compra até{" "}
                <b>5 cartas</b> (mão máxima de 10). Clique numa carta
                para jogar — o custo sai dos PA.
              </li>
              <li>
                <b>Tipos de carta:</b> <b>Ataque</b> causa dano e quebra
                Tenacidade, <b>Habilidade</b> defende, compra cartas e
                gera EP, <b>Aprimoramento</b> te fortalece pela batalha
                inteira.
              </li>
              <li>
                <b>Tenacidade:</b> a barra azul do inimigo. Zere ela para
                causar <b>QUEBRA</b>: ele perde o turno, sofre +50% de
                dano enquanto quebrado e você ganha uma <b>Epifania</b>.
              </li>
              <li>
                <b>Fraqueza:</b> cartas do elemento da fraqueza do
                inimigo causam <b>+50% de dano</b> (e de Tenacidade).
                Olhe o selo no painel do inimigo.
              </li>
              <li>
                <b>Ego Skill:</b> jogar cartas e sofrer dano enche o{" "}
                <b>EP</b>. Com 80 EP, libere a <b>Ruptura do Amanhecer</b>{" "}
                — o ultimate do Cavaleiro.
              </li>
              <li>
                <b>Corrida:</b> são 3 batalhas. Vencendo, escolha{" "}
                <b>1 carta nova</b> para o baralho e recupere 12 de HP.
              </li>
              <li>
                <b>Personagem criado:</b> baralho com as até <b>7 cartas
                que você criou</b>, comprando <b>2 por turno</b> em vez
                de 5. A afinidade define o elemento das cartas de ATK.
              </li>
              <li>
                <b>Preset gerado:</b> na criação, a <b>classe</b> define
                os efeitos das cartas, a <b>raça</b> dá status e a{" "}
                <b>afinidade</b> define os efeitos em 3 estágios — o 3º
                é o <b>auge</b>. Cartas de debuff aplicam o efeito da
                afinidade (1 PA = 1º estágio, 2 PA = 2º estágio).
              </li>
              <li>
                <b>Arena (igual à do Platis):</b> a batalha acontece num
                grid de <b>16×12</b> — você escolhe a arena antes da
                corrida (clássica, Vulcânica, Aquática, Mágica, Domínio
                de Jörmungandr e mais 15). Você começa à esquerda e o
                inimigo à direita, a <b>7 casas</b> de distância.
              </li>
              <li>
                <b>Movimento:</b> todo turno você anda até <b>3 casas de
                graça</b> (clique numa casa destacada). Pode gastar{" "}
                <b>1 PA</b> para andar mais 3 casas, 1 vez por turno. O
                inimigo anda até <b>2 casas</b> em direção a você quando
                está longe demais para atacar.
              </li>
              <li>
                <b>Alcance:</b> a distância conta em casas. Cartas de{" "}
                <b>ATK</b> alcançam <b>3 casas</b>, <b>debuff 5 casas</b>{" "}
                e a <b>Ego Skill 6 casas</b>; buff, heal, defesa e
                compra são em você mesmo e não precisam de alcance. Carta
                fora de alcance não pode ser jogada — aproxime-se no grid.
              </li>
            </ul>
            <h3>Seu baralho inicial — 12 cartas</h3>
            <p>
              O Cavaleiro do Vazio, sozinho contra os Ecos do Caos.
              Depois de cada vitória, o baralho cresce com a carta que
              você escolher.
            </p>
            <div className="cdv-decklist">
              {Object.keys(deckCounts(STARTER, s)).map((id) => {
                const c = CARDS[id];
                const n = deckCounts(STARTER, s)[id];
                return (
                  <span className="cdv-chip" key={id}>
                    {c.name}{" "}
                    <small>
                      · {c.cost} PA{n > 1 ? ` · ×${n}` : ""}
                    </small>
                  </span>
                );
              })}
            </div>
            <h3 style={{ marginTop: 14 }}>Os inimigos</h3>
            <ul>
              {ENEMIES.map((e) => (
                <li key={e.id}>
                  <b>
                    {e.emoji} {e.name}
                    {e.boss ? " (chefe)" : ""}
                  </b>{" "}
                  — fraco contra <b>{e.weak}</b>. {e.desc}
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 10 }}>
              <b>Ego Skill — Ruptura do Amanhecer:</b> 26 de dano + 20 de
              dano de Tenacidade, ignora fraqueza. Custa 80 EP.
            </p>
            <button
              className="cdv-btn cdv-primary"
              style={{ marginTop: 14, width: "100%" }}
              onClick={() => setHowToOpen(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {deckOpen && (
        <div className="cdv-scrim">
          <div className="cdv-modal">
            <h2>Seu baralho</h2>
            <p className="cdv-sub">
              {s.deckAll.length} cartas no total (inclui as da mão, compra e
              descarte).
            </p>
            <div className="cdv-decklist">
              {Object.keys(deckCounts(s.deckAll, s)).map((id) => {
                const c = resolveCard(s, id);
                const n = deckCounts(s.deckAll, s)[id];
                if (!c) return null;
                return (
                  <span className="cdv-chip" key={id}>
                    {c.name}{" "}
                    <small>
                      · {c.cost} PA · {typeLabel(c.type)}
                      {n > 1 ? ` · ×${n}` : ""}
                    </small>
                  </span>
                );
              })}
            </div>
            <button
              className="cdv-btn cdv-primary"
              style={{ marginTop: 14, width: "100%" }}
              onClick={() => setDeckOpen(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
