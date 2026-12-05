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

## Entrada e criação de personagem

A primeira tela é limpa, estilo login: só o título, uma frase curta e
os botões **Jogar** e **Criar personagem**. As regras, o baralho inicial
e os inimigos não ficam mais na primeira tela — estão no **"Como
joga"**, aberto por um botão discreto na entrada, na tela de seleção de
personagem e na batalha. Depois de **Jogar** vem a tela **Meus
personagens**, com a lista dos salvos e o botão para entrar na arena
com o Cavaleiro do Vazio (modo clássico).

Na tela inicial dá para **criar personagens** em um assistente de
**2 passos**, para não amontoar tudo numa tela só. Personagens ficam
salvos no navegador (localStorage) — dá para criar vários, escolher um
para jogar, editar e apagar. O modo clássico (Cavaleiro do Vazio,
baralho de 12) continua existindo.

- **Passo 1 — Seleção**: só a escolha de raça (25, com busca), classe
  (43, com busca) e afinidade (8). Mostra a passiva da raça e da classe
  selecionadas e um resumo do que foi escolhido (HP inicial, bônus de
  classe, efeitos da afinidade). O botão "Continuar" só habilita com
  raça + classe + afinidade escolhidas.
- **Passo 2 — Configurações**: nome do personagem e criação das cartas
  dele, com prévia do baralho montado. O botão "Voltar" retorna ao
  Passo 1 **sem perder** as escolhas; "Salvar personagem" exige nome e
  ao menos 1 carta. Clicar num personagem já salvo vai direto para a
  batalha, sem passar pelo assistente.

- **Presets**: 8 presets de raça+classe, 2 por tier (Rare, Legendary,
  Extreme, Extra), no topo do Passo 1 — ex.: Pacto Infernal (Demônio +
  Bruxo, Fogo), Morte Dracônica (Dragonoide + Ceifador, Trevas), Ilusões
  (Kitsune + Ilusionista, Mágico). Escolher um preset preenche raça,
  classe, afinidade e as 7 cartas dele; tudo continua editável antes de
  salvar (trocar raça, classe ou afinidade à mão faz o preset deixar de
  valer). Personagens vindos de um preset mostram o nome dele no cartão
  em "Meus personagens". As cartas dos presets usam só os tipos e efeitos
  que já existem — só nomes e temas mudam; nenhum efeito novo por
  afinidade/tipo.
- **Catálogo do Platis**: as 25 raças, 43 classes e 8 afinidades são as de
  `Platis_Raizes` (`src/data/catalog.ts`), com os mesmos nomes, passivas e
  descrições. A lista tem busca para achar raça e classe rápido.
- **Cartas criadas**: até **7 por personagem**. Para cada carta o jogador
  escolhe o tipo — **ATK, buff, debuff, heal** (obrigatórios), mais
  **defesa** e **compra** —, o custo em PA (1 ou 2; compra aceita 0) e o
  nome. Os efeitos seguem a tabela do jogo: ATK 1 PA = 7 de dano / 3 de
  Tenacidade, 2 PA = 13 / 6; buff +2/+4 de Força; debuff Queimadura 3/5
  por 2 turnos; heal 8/14 de HP; defesa 8/15 de Escudo; compra 1/2 cartas.
- **Regra do modo criado**: as 7 cartas formam o baralho do personagem e
  ele **compra 2 cartas por turno** (em vez de 5). PA continua 3 por
  turno, mão máxima 10, e o resto (Tenacidade/Quebra, fraqueza, Epifania,
  Ego Skill, recompensa de 1 carta por vitória) continua igual. Com menos
  de 7 cartas, o baralho é só as criadas; sem nenhuma carta, não dá para
  entrar na corrida.

### O que é mecânica e o que é só texto

- **Afinidade (mecânica)**: define o elemento das cartas de ATK do
  personagem. Fogo vira Brasa, físico vira Aço e mágico vira Vazio — essas
  3 afinidades exploram as fraquezas dos inimigos. Água, terra, vento, luz
  e trevas mantêm o nome da afinidade como elemento e não acertam nenhuma
  fraqueza atual. Os 3 estágios de efeitos de cada afinidade (ex.: Fogo
  Queimadura → Combustão → Explosão) aparecem na ficha, como texto.
- **Raça (mecânica parcial)**: o tier dá bônus de HP máximo — Normal +0,
  Legendary +10, Extreme +14, Extra +10. A passiva da raça aparece na
  ficha como texto e **não** vira mecânica neste jogo de cartas.
- **Classe (mecânica parcial)**: o atributo principal dá um bônus no
  início de cada batalha — ATK/ATK MGC: +1 de Força; DEF: +6 de Escudo;
  RES/INT: +12 de EP; AGI: +1 carta no 1º turno. A passiva da classe
  aparece na ficha como texto e **não** vira mecânica.
- Implementar as 25+43 passivas como mecânicas completas está fora de
  escopo: este é um jogo de cartas, não a mesa do Platis.
- **Trabalho futuro (decidido pelo Jota, não feito aqui)**: os efeitos
  das cartas criadas passarem a depender da **afinidade + tipo da
  carta** — hoje cada tipo tem um efeito fixo por custo (ex.: ATK 1 PA
  sempre 7 de dano / 3 de Tenacidade) e a afinidade só define o
  elemento das cartas de ATK.

## Onde está o código

- `src/routes/index.tsx` — rota inicial, interface do jogo em React.
- `src/lib/caos-do-vazio/data.ts` — cartas, inimigos, epifanias e constantes.
- `src/lib/caos-do-vazio/engine.ts` — motor do jogo (estado puro, sem
  React): turnos, Tenacidade/Quebra, fraqueza, Epifania, Ego, recompensa.
- `src/lib/caos-do-vazio/catalog.ts` — 25 raças, 43 classes, 8 afinidades,
  efeitos de afinidade, elemento por afinidade e bônus de raça/classe.
- `src/lib/caos-do-vazio/characters.ts` — criação de personagem e de
  cartas, efeitos das cartas criadas e persistência em localStorage.
- `src/lib/caos-do-vazio/presets.ts` — 8 presets de raça+classe (2 por
  tier), com baralho preset de 7 cartas cada.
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
