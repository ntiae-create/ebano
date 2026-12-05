// Caos do Vazio — rota inicial do ebano.
//
// O ebano era uma mesa de RPG em tempo real; a rota "/" agora abriga o
// jogo de cartas Caos do Vazio (protótipo do Space rpg-de-cartas, portado
// para TanStack Start + React). As outras rotas do ebano (/mesa/$code e
// /api/rtc) não foram tocadas. Estado do jogo só em React (useState),
// sem auth e sem banco de dados.

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import "../lib/caos-do-vazio/game.css";
import {
  CARDS,
  EGO_NAME,
  ENEMIES,
  STARTER,
} from "../lib/caos-do-vazio/data";
import {
  chooseEpiphany,
  chooseReward,
  egoCost,
  endTurn,
  initialState,
  newRun,
  playCard,
  typeLabel,
  useEgo,
  type RunState,
} from "../lib/caos-do-vazio/engine";

export const Route = createFileRoute("/")({ component: CaosDoVazio });

function deckCounts(deckAll: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of deckAll) counts[id] = (counts[id] ?? 0) + 1;
  return counts;
}

function CaosDoVazio() {
  const [s, setS] = useState<RunState>(() => initialState());
  const [deckOpen, setDeckOpen] = useState(false);

  const start = () => {
    setS(newRun());
    setDeckOpen(false);
  };

  return (
    <div className="cdv">
      <div className="cdv-wrap">
        {s.screen === "intro" && (
          <section>
            <div className="cdv-hero">
              <div className="cdv-hero-art" aria-hidden="true">
                ⚔️
              </div>
              <div className="cdv-overlay">
                <h1>Caos do Vazio</h1>
                <p>
                  Um RPG de cartas em turnos no estilo roguelike de baralho:
                  monte sua mão, quebre a Tenacidade do inimigo e desperte
                  sua Ego Skill no momento certo. Jogo separado — pronto para
                  ser ligado ao Platis depois.
                </p>
                <div className="cdv-tagrow">
                  <span className="cdv-tag">Compra 5 cartas por turno</span>
                  <span className="cdv-tag">3 PA por turno</span>
                  <span className="cdv-tag">Ego Skill com EP</span>
                  <span className="cdv-tag">Quebra de Tenacidade</span>
                  <span className="cdv-tag">Epifanias</span>
                </div>
              </div>
            </div>

            <div className="cdv-grid2">
              <div className="cdv-panel">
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
                </ul>
                <button className="cdv-btn cdv-primary cdv-big" onClick={start}>
                  Entrar na arena
                </button>
              </div>
              <div className="cdv-panel">
                <h2>Seu baralho inicial — 12 cartas</h2>
                <p>
                  O Cavaleiro do Vazio, sozinho contra os Ecos do Caos.
                  Depois de cada vitória, o baralho cresce com a carta que
                  você escolher.
                </p>
                <div className="cdv-decklist">
                  {Object.keys(deckCounts(STARTER)).map((id) => {
                    const c = CARDS[id];
                    const n = deckCounts(STARTER)[id];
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
              </div>
            </div>
          </section>
        )}

        {s.screen === "battle" && s.enemy && (
          <section>
            <div className="cdv-topbar">
              <div className="cdv-stage">
                Batalha {s.stage + 1} de {ENEMIES.length}
                {s.enemy.boss ? " — CHEFE" : ""} · Turno {s.turn}
              </div>
              <div className="cdv-actions">
                <button
                  className="cdv-btn cdv-small"
                  onClick={() => setDeckOpen(true)}
                >
                  Ver baralho ({s.deckAll.length})
                </button>
                <button className="cdv-btn cdv-small" onClick={start}>
                  Recomeçar corrida
                </button>
              </div>
            </div>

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
                      Queimadura {s.enemy.burn} ({s.enemy.burnTurns})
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
                    "cdv-ego-btn" + (s.ep >= egoCost(s) ? " cdv-ready" : "")
                  }
                  disabled={s.ep < egoCost(s)}
                  onClick={() => setS(useEgo(s))}
                >
                  Ego Skill — {EGO_NAME} ({egoCost(s)} EP)
                </button>
              </div>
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
                {s.hand.length} carta(s) na mão · mão máxima 10
              </span>
            </div>
            <div className="cdv-hand">
              {s.hand.length === 0 && (
                <p style={{ color: "var(--cdv-muted)" }}>
                  Sem cartas na mão — encerre o turno para comprar.
                </p>
              )}
              {s.hand.map((id, idx) => {
                const c = CARDS[id];
                return (
                  <button
                    key={`${id}-${idx}`}
                    className={`cdv-card cdv-${c.type}`}
                    disabled={c.cost > s.ap}
                    onClick={() => setS(playCard(s, idx))}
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
                onClick={start}
              >
                Jogar outra corrida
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
                const c = CARDS[id];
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

      {deckOpen && (
        <div className="cdv-scrim">
          <div className="cdv-modal">
            <h2>Seu baralho</h2>
            <p className="cdv-sub">
              {s.deckAll.length} cartas no total (inclui as da mão, compra e
              descarte).
            </p>
            <div className="cdv-decklist">
              {Object.keys(deckCounts(s.deckAll)).map((id) => {
                const c = CARDS[id];
                const n = deckCounts(s.deckAll)[id];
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
