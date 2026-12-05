# Ébano — Caos do Vazio

O repositório **ebano** agora abriga o **Caos do Vazio**, um RPG de cartas
jogável no estilo Chaos Zero Nightmare (roguelike de baralho, com cartas e
skills). O jogo foi portado do protótipo do Space `rpg-de-cartas` para a
estrutura TanStack Start + React 19 + Vite + Tailwind que já existia aqui,
sem apagar nada do scaffold original.

> Projeto separado do Platis por decisão do Jota: primeiro o jogo de cartas
> fica sozinho no ebano; a junção com o Platis (RPG_platis_mid) vem depois.

## Como rodar

```sh
npm install
npm run dev
```

O jogo abre na rota inicial (`/`). As outras rotas do ebano (`/mesa/$code`
e `/api/rtc`, da mesa de RPG em tempo real) não foram tocadas.

## O jogo

Corrida roguelike de **3 batalhas**: Eco Oco, Oráculo do Vazio e o chefe
Devorador de Brasas.

- Cada turno você compra **5 cartas** e tem **3 PA** para gastar; mão máxima
  de **10** cartas.
- Cartas de **Ataque** (dano e Tenacidade), **Habilidade** (escudo, compra,
  EP) e **Aprimoramento** (buff pela batalha inteira, exila após o uso).
- **Tenacidade**: zere a barra azul para causar **QUEBRA** — o inimigo perde
  o turno, sofre +50% de dano enquanto quebrado e você ganha uma
  **Epifania** (aprimoramento permanente da corrida).
- **Fraqueza elemental**: cartas do elemento da fraqueza do inimigo causam
  +50% de dano (e de Tenacidade).
- **Ego Skill — Ruptura do Amanhecer**: jogar cartas e sofrer dano enche o
  EP; com 80 EP (60 com a Epifania Ego Desperto) libera 26 de dano + 20 de
  Tenacidade.
- Após cada vitória, escolha **1 carta nova** para o baralho e recupere
  12 de HP. Baralho inicial de 12 cartas.
- Telas de vitória/derrota com reinício, registro da batalha e visualização
  do baralho e das pilhas (compra/descarte/exílio).

## Onde está o código

- `src/routes/index.tsx` — rota inicial, interface do jogo em React.
- `src/lib/caos-do-vazio/data.ts` — cartas, inimigos, epifanias e constantes.
- `src/lib/caos-do-vazio/engine.ts` — motor do jogo (estado puro, sem
  React): turnos, Tenacidade/Quebra, fraqueza, Epifania, Ego, recompensa.
- `src/lib/caos-do-vazio/game.css` — estilos do jogo (prefixo `.cdv`).
- `src/routes/__root.tsx` — só o título/descrição do app, agora
  "Caos do Vazio".

## Decisões do porte

- **Sem auth e sem banco de dados**: o estado do jogo vive só em React
  (`useState`), como no protótipo. Nada de migrations novas nem de
  `@/lib/db`.
- **Arte substituída**: as imagens `.webp` do protótipo (herói e 3 inimigos)
  são binárias e não podem ir no push por snapshot do GitHub (só UTF-8).
  No lugar, o jogo usa arte em CSS/emoji (⚔️ 👻 🔮 🐉) com gradientes.
  Os números, as regras e os textos das cartas são os mesmos do protótipo.
- **Scaffold intacto**: `package.json`, `vite.config.ts`, `server/`,
  `scripts/`, `migrations/` e `src/routes/mesa.$code` / `src/routes/api/rtc`
  não foram alterados.
