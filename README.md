# TWA 2026/27: projeto · project template

**Tecnologias Web Avançadas** · Licenciatura em Engenharia Informática · ISLA Gaia · 2026/27 · David Vaz ([@davidmgvaz](https://github.com/davidmgvaz))

**Relatório · Report:** [docs/index.html](docs/index.html). The README in full is [docs/readme.html](docs/readme.html). The PokéAPI report in full is [docs/integration.html](docs/integration.html).

**PT**: Repositório inicial do projeto de grupo. Criem o vosso a partir dele com **Use this template** (nome `twa-projeto-<dia|noite>-<nn>`, **privado**, com `davidmgvaz` como colaborador) e preencham a secção **Grupo** abaixo até **domingo 18/10**.
**EN**: Starter repository for the group project. Create yours from it with **Use this template** (name it `twa-projeto-<dia|noite>-<nn>`, **private**, with `davidmgvaz` as collaborator) and fill in the **Group** section below by **Sunday 18/10**.

## Grupo · Group

**Turma:** Dia

| Membro · Member | Nº | Entidade · Entity | Endpoints da API pública (lista · um item) · Public API endpoints (list · one item) |
|---|---|---|---|
|   Tiago Leite   | 22508572 | Pokémon | `https://pokeapi.co/api/v2/pokemon/` |
|   Pedro Silva   | 22311779 | Moves | `https://pokeapi.co/api/v2/move/` + `https://pokeapi.co/api/v2/move/1` |
|   Diego Vilela   | 22505041 | Items | `https://pokeapi.co/api/v2/item/` |
|   Elber António   | 22507915 | Abilities | `https://pokeapi.co/api/v2/ability/` |

**Uma entidade por membro**, de ponta a ponta: ecrãs Vue (M1), modelo e endpoints (M2), secção do relatório (M3). As perguntas da parte B do teste são sobre a entidade de cada membro. · **One entity per member**, end to end: Vue screens (M1), model and endpoints (M2), report section (M3). The part B test questions are about that member's entity.

## Tema · Theme

| | |
|---|---|
| **Tema · Theme** | Pokédex & teams |
| **API pública (M1) · Public API (M1)** | PokéAPI |
| **URL base da API · API base URL** | `https://pokeapi.co/api/v2/` |
| **Entidades (uma por membro) · Entities (one per member)** | Pokémon · Moves · Items · Abilities |

Temas propostos (documentação · URL base) · Proposed themes (docs · base URL):

| Tema · Theme | Entidades · Entities | API pública (M1) · Public API (M1) |
|---|---|---|
| Pokédex e equipas · Pokédex & teams | Pokémon · Treinador/Trainer · Equipa/Team · Torneio/Tournament · Troca/Trade | [PokéAPI](https://pokeapi.co/) · `https://pokeapi.co/api/v2/` |
| Séries de TV · TV series | Série/Series · Episódio/Episode · Ator/Actor · Watchlist · Review | [TVMaze](https://www.tvmaze.com/api) · `https://api.tvmaze.com/` |
| Biblioteca · Library | Livro/Book · Autor/Author · Leitor/Reader · Empréstimo/Loan · Editora/Publisher | [Open Library](https://openlibrary.org/developers/api) · `https://openlibrary.org/` |
| Receitas · Recipes | Receita/Recipe · Ingrediente/Ingredient · Categoria/Category · Plano semanal/Weekly plan · Utilizador/User | [TheMealDB](https://www.themealdb.com/api.php) · `https://www.themealdb.com/api/json/v1/1/` |
| Museu · Museum | Obra/Artwork · Artista/Artist · Exposição/Exhibition · Coleção/Collection · Visitante/Visitor | [Art Institute of Chicago](https://api.artic.edu/docs/) · `https://api.artic.edu/api/v1/` |
| Meteorologia local · Local weather | Cidade/City · Estação/Station · Observação/Observation · Alerta/Alert · Utilizador/User | [Open-Meteo](https://open-meteo.com/en/docs) · `https://api.open-meteo.com/v1/` |
| Música · Music | Artista/Artist · Álbum/Album · Faixa/Track · Playlist · Utilizador/User | [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) · `https://musicbrainz.org/ws/2/` |
| Lançamentos espaciais · Space launches | Lançamento/Launch · Foguetão/Rocket · Agência/Agency · Missão/Mission · Plataforma/Pad | [Launch Library 2](https://ll.thespacedevs.com/docs/) · `https://ll.thespacedevs.com/2.3.0/` (15 pedidos/hora · 15 requests/hour) |
| Desporto · Sports | Equipa/Team · Jogador/Player · Jogo/Match · Liga/League · Época/Season | [TheSportsDB](https://www.thesportsdb.com/free_sports_api) · `https://www.thesportsdb.com/api/v1/json/3/` (chave de teste `3` · test key `3`) |

**PT**: Escolham um tema da lista publicada no Moodle (*Temas do projeto*) ou proponham o vosso. Um tema próprio é aceite se a API pública **permitir CORS** e **não exigir chave**: ao entregar o URL do repositório no Moodle, escrevam o nome do tema e o URL da API no texto online da entrega; o docente aprova ou recusa no comentário de feedback. Até à aprovação, não contem com o tema.
**EN**: Pick a theme from the list published on Moodle (*Project themes*) or propose your own. An own theme is accepted if the public API **allows CORS** and **needs no key**: when submitting the repository URL on Moodle, write the theme name and the API URL in the submission's online text; the lecturer approves or refuses it in the feedback comment. Do not count on the theme until it is approved.

## Como correr · How to run

MongoDB Community na porta 27017 (Aula 10). A consola arranca o serviço Windows, o contentor Docker `twa-mongodb`, o `mongod` no PATH, ou um Community Server portátil em `%LOCALAPPDATA%\twa-projeto-dia-11\mongodb`. Depois, a partir da raiz:

```sh
.\manage.ps1                 # Windows: consola (menu à esquerda, descrição à direita)
./manage.sh                  # Git Bash / macOS / Linux

.\manage.ps1 --run stack.deploy_development   # Mongo + seed + Express :3000 + Vite :5173
.\manage.ps1 --run stack.deploy_production    # Mongo + seed + vite build + Express :3000
```

Na consola: **s** pára a API e o Vite (fecha as janelas `TWA-api` e `TWA-frontend`); **x** pára também o MongoDB. Os logs do Express e do Vite aparecem nessas janelas. `Ctrl+C` numa delas pára só esse processo.

Ou os comandos do Caderno, à mão:

```sh
cd server
cp .env.example .env     # Windows: copy .env.example .env
npm install
npm run seed
npm run dev              # Express · http://localhost:3000

cd ../client
npm install
npm run manage           # live Vite · http://localhost:5173 (proxy /api → :3000)
npm run test:pokemon-api # mocked client tests (M1 + M2 criteria)
cd ../server && npm test  # Zod, 400/404 JSON, seed files (no Mongo)
```

Desenvolvimento · Development: two processes, Vite proxies `/api` to Express (Caderno point 9).  
Produção local · Local production: `vite build`, then `NODE_ENV=production npm start` in `server/` so the same origin serves the built app and `/api`. Caderno M2 does not ask for Atlas or a public host.

Requisitos · Requirements: Node.js 22 LTS, npm 10, Git, MongoDB local.

O `seed` pode correr duas vezes: faz upsert pelo `name` na coleção `pokemons` e não duplica documentos. A amostra está em `server/data/pokemon.json` (10 Pokémon). Não carrega Moves, Items, nem Abilities. A PokéAPI é a fonte dessa amostra, não o URL do cliente. · Seed may run twice: it upserts by `name` into the `pokemons` collection and does not duplicate documents. The snapshot is `server/data/pokemon.json` (10 Pokémon). It does not load Moves, Items, or Abilities. PokéAPI is the source of that snapshot, not the client URL.

## Estrutura · Structure

```
client/src/
├── main.js                         createApp(App).use(router).mount('#app')
├── App.vue                         navegação + <RouterView> · navigation + <RouterView>
├── router.js                       uma rota por ecrã · one route per screen
├── Home.vue                        página inicial: tema, grupo · home page: theme, group
├── useLoad.js                      loading | error | ready (Diego); o Pokémon importa-o
├── api/getJSON.js                  fetch de Items, Moves e Abilities · their fetch
├── shared/api/get-json.js          fetch usado só pelo Pokémon · Pokémon fetch only
├── features/pokemon/               pokemon.api.js + api/ + pages/ + components/ + tests/
└── entities/
    ├── moves/                      Pedro Silva: /move/
    ├── items/                      Diego Vilela: /item/
    └── abilities/                  Elber António: /ability/
server/
├── .env.example                    PORT e MONGODB_URI
├── data/pokemon.json               amostra do seed (≥ 10)
└── src/
    ├── server.js                   listen + mongoose.connect
    ├── app.js                      /api/pokemon
    ├── config.js                   PORT, MONGODB_URI
    ├── errors.js · validate.js
    └── entities/pokemon/           model.js, schema.js, router.js, map.js
```

**Pokémon** vive em `client/src/features/pokemon/` e `server/src/entities/pokemon/`. As rotas `/pokemon`, `/pokemon/new`, `/pokemon/search`, `/pokemon/:id/edit` e `/pokemon/:id` estão no `router.js`. O cliente chama `/api/pokemon`. Items, Moves e Abilities continuam em `client/src/entities/` e nos mesmos URLs (`/items`, `/moves`, `/abilities`). · **Pokémon** lives in `client/src/features/pokemon/` and `server/src/entities/pokemon/`. The `/pokemon`, `/pokemon/new`, `/pokemon/search`, `/pokemon/:id/edit`, and `/pokemon/:id` routes are in `router.js`. The client calls `/api/pokemon`. Items, Moves, and Abilities stay under `client/src/entities/` and keep the same URLs.

**Porquê esta forma · Why this shape**

O ecrã Pokémon chama-se `*Page.vue` e a criação `PokemonCreatePage.vue`. O nome da rota continua `pokemon-new`. A entrada pública é `pokemon.api.js`. Items, Moves e Abilities não foram movidos: os seus ecrãs e os endpoints `/item/`, `/move/` e `/ability/` ficam nos ficheiros originais. O Pokémon importa `useLoad.js` tal como está. O cliente é JavaScript. O logger de desenvolvimento continua em `client/src/entities/Pokemon/api/development/log.js` e é reexportado por `app/development/index.js`. · Pokémon screens are `*Page.vue` and the create screen is `PokemonCreatePage.vue`. The route name stays `pokemon-new`. The public module is `pokemon.api.js`. Items, Moves, and Abilities were not moved: their screens and the `/item/`, `/move/`, and `/ability/` endpoints stay in the original files. Pokémon imports `useLoad.js` as it is. The client is JavaScript. The dev logger still lives at `client/src/entities/Pokemon/api/development/log.js` and is re-exported from `app/development/index.js`.

## Calendário · Calendar

| Marco · Milestone | O quê · What | Peso · Weight | Prazo · Deadline |
|---|---|---|---|
| **M1** | Vue sobre a API pública: lista, detalhe, formulário, routing, um ecrã por membro · Vue over the public API: list, detail, form, routing, one screen per member | 10% | dom. · Sun 08/11/2026 |
| **M2** | API própria Node + Express + MongoDB, uma entidade por membro, com relações; o frontend passa a usá-la · your own API, one entity per member, with relations; the frontend switches to it | 15% | dom. · Sun 06/12/2026 |
| **M3** | PWA + Canvas + relatório ≤ 2 páginas + apresentação no workshop de 14/01 · PWA + Canvas + report ≤ 2 pages + presentation at the 14/01 workshop | 15% | dom. · Sun 17/01/2027 |

**IA generativa · Generative AI:** permitida no projeto com **declaração obrigatória** no README e no relatório (o que, onde, como foi verificado). · allowed in the project with a **mandatory declaration** in the README and the report (what, where, how it was checked).

## Endpoints (Pokémon)

| Método | Caminho | O quê |
|---|---|---|
| GET | `/api/pokemon?page=&q=` | Lista paginada. Cada linha é `{ id, name }`. `q` filtra o `name`. |
| GET | `/api/pokemon/:id` | Um documento. `:id` é o `_id`, o `name`, ou o número da Pokédex (`pokeNumber`). |
| POST | `/api/pokemon` | Cria; 201. Corpo do formulário. |
| PUT | `/api/pokemon/:id` | Substitui nome, tipo, altura e peso. As estatísticas do seed mantêm-se. |
| DELETE | `/api/pokemon/:id` | Remove; 204. |

O detalhe devolve `id`, `pokeNumber`, `name`, `types`, `height`, `weight`, `sprite`, `spriteShiny`, `stats` e `statsTotal`. O mesmo schema Zod em `server/src/entities/pokemon/schema.js` valida essa resposta no servidor e no cliente. Um campo a mais, em falta, ou com o tipo errado é rejeitado. A entrada está anotada como `unknown` e a saída como o documento. `npm test` inclui essa verificação de tipos. Nesse ficheiro estão também `LIST_PAGE_SIZE` (20), `LIST_PAGE_SIZE_MAX` (50), `MAX_PAGE` (10000), os padrões do nome, do tipo, do id e do número da Pokédex, e o fator ×10 da altura e do peso. O `skip` da página está só no `router.js`. `MONGODB_URI` é lido só em `server/src/config.js`. Não inclui ability, texto de espécie, género, taxa de captura, evoluções nem fraquezas. O bloco de estatísticas só aparece quando há valores. · Detail returns `id`, `pokeNumber`, `name`, `types`, `height`, `weight`, `sprite`, `spriteShiny`, `stats`, and `statsTotal`. The same Zod schema in `server/src/entities/pokemon/schema.js` checks that response on the server and on the client. An extra field, a missing field, or a wrong type is rejected. Input is annotated as `unknown` and the return is the document. `npm test` typechecks that path. That file also defines `LIST_PAGE_SIZE` (20), `LIST_PAGE_SIZE_MAX` (50), `MAX_PAGE` (10000), the name, type, id, and Pokédex patterns, and the ×10 size factor. The page skip lives only in `router.js`. `MONGODB_URI` is read only in `server/src/config.js`. It does not include an ability, species text, gender, catch rate, evolutions, or weaknesses. The stats block appears only when values are present.

O formulário envia `type` (uma string), `height` em metros e `weight` em quilogramas. O MongoDB guarda `types` (array), altura em decímetros e peso em hectogramas. A resposta pública usa `id` (string do `_id`). A lista mostra o nome formatado; a chave da rota continua a ser o `id`.

## O que corrigimos do M1

- O formulário já não guarda em memória: o POST vai para a API do grupo e sobrevive ao F5.
- Os identificadores da lista e do detalhe passaram a ser o `_id` do MongoDB. A pesquisa também aceita o nome e o número da Pokédex (`/pokemon/1` abre o Bulbasaur).
- Há ecrã de edição em `/pokemon/:id/edit` e apagar no detalhe, com confirmação.
- Os erros 400 da API aparecem ao lado do campo no mesmo `PokemonForm.vue`.
- O Vite envia `/api` para `http://localhost:3000`.
- Items, Moves e Abilities no cliente não foram reescritos.

## Quem fez o quê · Who did what

| Membro · Member | Entidade · Entity | Pasta · Folder |
|---|---|---|
| Tiago Leite | Pokémon | `client/src/features/pokemon/` + `server/src/entities/pokemon/` |
| Pedro Silva | Moves | `client/src/entities/moves/` |
| Diego Vilela | Items | `client/src/entities/items/` + `client/src/useLoad.js` |
| Elber António | Abilities | `client/src/entities/abilities/` |

Notas sobre Items · Notes on Items:
- A lista da PokéAPI só devolve `name` e `url`; o `api.js` extrai o id do `url` e o detalhe vai a `/item/{id}`.
- A API é só de leitura: o formulário guarda numa lista local em memória (`localStore.js`) e os itens criados aparecem na lista marcados como _local_ (perdem-se ao recarregar). No M2 o mesmo formulário passa a fazer POST à nossa API.

Notas sobre Abilities · Notes on Abilities:
- A lista da PokéAPI (`/ability/?limit=20&offset=N`) só devolve `name` e `url`; o `api.js` extrai o id do `url` e o detalhe vai a `/ability/{id}`. A página fica no URL (`?page=`), por isso back, reload e links partilháveis funcionam.
- A API é só de leitura: o formulário (`/abilities/new`) guarda num array em memória dentro do `api.js` (`create()`) e as habilidades criadas aparecem à frente da lista, na página 1, marcadas como _(local)_ (perdem-se ao recarregar). No M2 as mesmas funções `list`, `get` e `create` passam a falar com a nossa API.

## Declaração de IA · AI declaration

**Pokémon (Tiago Leite):**
- **O quê · What:** Grok (Cursor) implementou o M2 da entidade Pokémon: API Express em `server/src/entities/pokemon/` (`model.js`, `schema.js`, `router.js`, `map.js`), schema Zod, seed de 10 documentos, cliente `list` / `get` / `create` / `update` / `remove` sobre `/api/pokemon`, e pesquisa por `_id`, nome ou número da Pokédex. O detalhe guarda só os campos do recurso Pokémon. · Grok (Cursor) implemented Pokémon M2 on `/api/pokemon`: Express API, Zod schema, a 10-document seed, client `list` / `get` / `create` / `update` / `remove`, and lookup by document id, name, or Pokédex number. Detail stores only the Pokémon resource fields.
- **Onde · Where:** `server/src/` (esqueleto e `entities/pokemon/`), `server/data/pokemon.json`, `client/src/features/pokemon/`, rotas Pokémon em `client/src/router.js`, proxy em `client/vite.config.js`, `scripts/manage-console.mjs`, `scripts/manage-environment.mjs`, `README.md`.
- **Como foi verificado · How it was checked:** `npm run test:pokemon-api` (34 testes simulados a `/api/pokemon`) e `cd server && npm test` (28 testes, sem Mongo, incluindo a verificação de tipos). Com o MongoDB local: `npm run seed` (10 documentos) e `GET /api/pokemon/1` devolve Bulbasaur com tipos, altura, peso, sprites e estatísticas, sem ability nem evoluções. No browser: lista de 10, pesquisa `25` abre o Pikachu, gravar a edição mantém as estatísticas, e um create sem estatísticas não mostra esse bloco. O registo de prova foi apagado e a lista voltou a 10.

- **O quê · What:** Claude (Anthropic) gerou a entidade Items e o composable `useLoad`, e atualizou `router.js` e `Home.vue`.
- **Onde · Where:** `client/src/entities/items/*`, `client/src/useLoad.js`, `client/src/router.js`, `client/src/Home.vue` e esta secção do README.
- **Como foi verificado · How it was checked:** `npm run build` sem erros, `api.js` testada com respostas simuladas da PokéAPI e teste manual no browser (lista, página 2, detalhe, reload do detalhe, formulário em `/items/new` e botão voltar).

**Moves (Pedro Silva):**
- **Moves e integração com `main`**
- **O quê · What:** O assistente de IA do Copilot no VS Code ajudou a atualizar a branch `moves` com as alterações da `main` e a resolver o merge, preservando a navegação e as rotas de Moves e Abilities. Também ajudou a implementar etiquetas coloridas para os tipos dos moves e uma pesquisa em tempo real por nome parcial.
- **Onde · Where:** `client/src/App.vue`, `client/src/router.js` e `client/src/entities/moves/` (etiquetas de tipo e pesquisa em tempo real).
- **Como foi verificado · How it was checked:** O utilizador resolveu os conflitos e concluiu o merge. `npm.cmd run build` foi executado na pasta `client` e terminou sem erros.

**Abilities (Elber António):**
- **O quê · What:** Claude (Anthropic) gerou a entidade Abilities (`api.js`, `AbilitiesList.vue`, `AbilityDetail.vue`, `AbilityForm.vue`, `AbilityNew.vue`) e acrescentou as rotas ao `router.js`, o link à `App.vue` e o link da entidade à `Home.vue`.
- **Onde · Where:** `client/src/entities/abilities/*`, `client/src/router.js`, `client/src/App.vue`, `client/src/Home.vue` e a secção Abilities deste README.
- **Como foi verificado · How it was checked:** `npm run build` sem erros e `api.js` testada com respostas simuladas da PokéAPI (lista, página 2, detalhe, item local). Teste manual no browser: lista, página 2, detalhe, reload do detalhe e `/abilities/new` → guardar → back (o item novo aparece primeiro, marcado como local), consola sem erros.
