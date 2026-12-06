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

## Arena do Platis

A batalha acontece na **arena do RPG_platis_mid**: um grid de **16
colunas × 12 linhas**, com o cenário escolhido antes da corrida. São as
mesmas 20 arenas do Platis — Arena clássica, Arena clássica II, Arena
destruída, Arena circular, Terra, Vulcânica, Aquática, Mágica, Física,
Floresta, Ruínas, Santuário, Rosas, Sund, Domínio de Ammit, Domínio de
Camazotz, Domínio de Jörmungandr, Domínio de Skoll e Hati, Domínio de
Tsuchigumo e Domínio de Wendigo — com arte em gradiente CSS + emoji (as
imagens `.jpg` do Platis são binárias e não podem ir no push por
snapshot, mesmo motivo da arte das cartas). A arena escolhida vale para
a corrida inteira, no modo clássico e no modo criado.

- **Posições**: o herói começa à esquerda (coluna 5, linha 6) e o
  inimigo à direita (coluna 12, linha 6) — **7 casas** de distância.
- **Movimento**: todo turno o herói anda até **3 casas de graça**
  (clique numa casa destacada ao redor). Pode gastar **1 PA** para
  andar mais 3 casas, **1 vez por turno** (botão "Mover de novo — 1
  PA"). Não dá para andar para cima da casa do inimigo.
- **Alcance** (distância em casas, Manhattan): cartas de **ATK**
  alcançam **3 casas**, **debuff 5 casas** e a **Ego Skill 6 casas**;
  buff, heal, defesa e compra são em você mesmo e não precisam de
  alcance. Carta fora de alcance não pode ser jogada (o botão mostra o
  motivo, ex.: "fora de alcance — 5 casas"). A distância até o inimigo
  aparece no topo do grid.
- **Inimigo**: no turno dele, se o ataque dele estiver fora de alcance
  (ele ataca a 3 casas), ele anda até **2 casas** em direção ao herói
  antes de atacar; se mesmo assim ficar longe, não ataca nesse turno.
  Quando está quebrado, ele perde o turno e não anda.
- O resto continua igual: 3 PA por turno, compra de cartas,
  Tenacidade/Quebra, fraqueza elemental, Epifania, Ego Skill e
  recompensa por vitória.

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
- **Preset gerado (classe + raça + afinidade)**: para qualquer
  combinação raça+classe+afinidade o jogo gera o baralho preset na hora
  (25×43×8 combinações). Depois de escolher raça, classe e afinidade no
  Passo 1 aparece o painel **"Preset gerado"** com as 3 linhas do
  modelo — **Efeito** (da classe: perfil do baralho), **Status** (da
  raça: bônus de batalha/HP) e **Afinidade** (os 3 efeitos em estágios,
  o 3º é o **auge**) — e o botão **"Usar este baralho"** preenche as 7
  cartas geradas, que continuam editáveis na próxima tela. A ficha do
  personagem (em "Meus personagens" e na batalha) mostra as mesmas 3
  linhas. Exemplos: Humano + Guerreiro + Fogo gera o perfil Equilíbrio
  (3 ATK, 1 buff, 1 debuff, 1 heal, 1 defesa), +6 de EP e Queimadura →
  Combustão → Explosão (auge); Elfo + Clérigo + Luz gera o perfil Cura
  (2 ATK, 3 heal, 1 buff, 1 defesa), +1 de Força e Clarão →
  Purificação → Proteção (auge); Dragonoide + Ceifador + Trevas gera o
  perfil Fúria (5 ATK, 1 buff, 1 heal), +1 de Força e Escuridão →
  Maldição → Drenagem (auge). As tabelas do modelo (43 classes, 25
  raças) estão em `src/lib/caos-do-vazio/generator.ts`, cada uma com 1
  linha de justificativa.
- **Catálogo do Platis**: as 25 raças, 43 classes e 8 afinidades são as de
  `Platis_Raizes` (`src/data/catalog.ts`), com os mesmos nomes, passivas e
  descrições. A lista tem busca para achar raça e classe rápido.
- **Cartas criadas**: até **7 por personagem**. Para cada carta o jogador
  escolhe o tipo — **ATK, buff, debuff, heal** (obrigatórios), mais
  **defesa** e **compra** —, o custo em PA (1 ou 2; compra aceita 0) e o
  nome. Os efeitos seguem a tabela do jogo: ATK 1 PA = 7 de dano / 3 de
  Tenacidade, 2 PA = 13 / 6; buff +2/+4 de Força; debuff 3/5 por 2
  turnos, aplicando o **efeito da afinidade** (1 PA = 1º estágio, 2 PA
  = 2º estágio — ex.: Fogo aplica Queimadura/Combustão, Água aplica
  Molhado/Frio); heal 8/14 de HP; defesa 8/15 de Escudo; compra 1/2 cartas.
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
  fraqueza atual. As cartas de **debuff** aplicam o efeito da afinidade
  (1 PA = 1º estágio, 2 PA = 2º estágio — ex.: Fogo Queimadura/Combustão,
  Água Molhado/Frio, Trevas Escuridão/Maldição); o 3º estágio aparece na
  ficha como **auge**. Os números dos efeitos continuam os dos templates
  (debuff 3/5 por 2 turnos).
- **Raça (mecânica parcial)**: o tier dá bônus de HP máximo — Normal +0,
  Legendary +10, Extreme +14, Extra +10 — e a raça dá um bônus de status
  no início de cada batalha (ex.: Humano +6 de EP, Anão +6 de Escudo,
  Vampiro +10 de HP máximo, Semi-besta +1 carta no 1º turno), derivado
  da passiva dela. A passiva da raça aparece na ficha como texto e **não**
  vira mecânica neste jogo de cartas.
- **Classe (mecânica parcial)**: o atributo principal dá um bônus no
  início de cada batalha — ATK/ATK MGC: +1 de Força; DEF: +6 de Escudo;
  RES/INT: +12 de EP; AGI: +1 carta no 1º turno — e a classe define o
  **perfil de efeitos** do baralho gerado (ex.: Berserk = Fúria, 5 ATK;
  Clérigo = Cura, 3 heal). A passiva da classe aparece na ficha como
  texto e **não** vira mecânica.
- Implementar as 25+43 passivas como mecânicas completas está fora de
  escopo: este é um jogo de cartas, não a mesa do Platis.
- **Trabalho futuro (decidido pelo Jota, não feito aqui)**: os números
  dos efeitos das cartas passarem a variar por **afinidade + tipo da
  carta** — hoje cada tipo tem um efeito fixo por custo (ex.: ATK 1 PA
  sempre 7 de dano / 3 de Tenacidade) e só o nome do efeito de debuff
  muda com a afinidade.

## Onde está o código

- `src/routes/index.tsx` — rota inicial, interface do jogo em React.
- `src/lib/caos-do-vazio/data.ts` — cartas, inimigos, epifanias e constantes.
- `src/lib/caos-do-vazio/engine.ts` — motor do jogo (estado puro, sem
  React): turnos, Tenacidade/Quebra, fraqueza, Epifania, Ego, recompensa,
  posições no grid, movimento e alcance.
- `src/lib/caos-do-vazio/arena.ts` — a arena do Platis: grid 16×12, as 20
  arenas (gradiente + emoji), distância Manhattan, alcances e regras de
  movimento.
- `src/lib/caos-do-vazio/catalog.ts` — 25 raças, 43 classes, 8 afinidades,
  efeitos de afinidade, elemento por afinidade e bônus de raça/classe.
- `src/lib/caos-do-vazio/characters.ts` — criação de personagem e de
  cartas, efeitos das cartas criadas e persistência em localStorage.
- `src/lib/caos-do-vazio/generator.ts` — gerador de presets por modelo
  (classe → perfil de efeitos, raça → status, afinidade → 3 estágios),
  com as 3 tabelas documentadas.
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
