# TWA 2026/27: projeto · project template

**Tecnologias Web Avançadas** · Licenciatura em Engenharia Informática · ISLA Gaia · 2026/27 · David Vaz ([@davidmgvaz](https://github.com/davidmgvaz))

**Relatório · Report:** [docs/index.html](docs/index.html). The README in full is [docs/readme.html](docs/readme.html). The PokéAPI report in full is [docs/integration.html](docs/integration.html).

**PT**: Repositório inicial do projeto de grupo. Criem o vosso a partir dele com **Use this template** (nome `twa-projeto-<dia|noite>-<nn>`, **privado**, com `davidmgvaz` como colaborador) e preencham a secção **Grupo** abaixo até **domingo 18/10**.
**EN**: Starter repository for the group project. Create yours from it with **Use this template** (name it `twa-projeto-<dia|noite>-<nn>`, **private**, with `davidmgvaz` as collaborator) and fill in the **Group** section below by **Sunday 18/10**.

## Grupo · Group

**Turma:** Dia

| Membro · Member | Nº | Entidade · Entity | Endpoints da API pública (lista · um item) · Public API endpoints (list · one item) | 
| ----- | ----- | ----- | ----- | 
| Tiago Leite | 22508572 | Pokémon | `https://pokeapi.co/api/v2/pokemon/` | 
| Pedro Silva | 22311779 | Moves | `https://pokeapi.co/api/v2/move/` + `https://pokeapi.co/api/v2/move/1` | 
| Diego Vilela | 22505041 | Items | `https://pokeapi.co/api/v2/item/` | 
| Elber António | 22507915 | Abilities | `https://pokeapi.co/api/v2/ability/` | 

**Uma entidade por membro**, de ponta a ponta: ecrãs Vue (M1), modelo e endpoints (M2), secção do relatório (M3). As perguntas da parte B do teste são sobre a entidade de cada membro. · **One entity per member**, end to end: Vue screens (M1), model and endpoints (M2), report section (M3). The part B test questions are about that member's entity.

## Tema · Theme

|  |  | 
| ----- | ----- | 
| **Tema · Theme** | Pokédex & teams | 
| **API pública (M1) · Public API (M1)** | PokéAPI | 
| **URL base da API · API base URL** | `https://pokeapi.co/api/v2/` | 
| **Entidades (uma por membro) · Entities (one per member)** | Pokémon · Moves · Items · Abilities | 

Temas propostos (documentação · URL base) · Proposed themes (docs · base URL):

| Tema · Theme | Entidades · Entities | API pública (M1) · Public API (M1) | 
| ----- | ----- | ----- | 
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

```
.\manage.ps1                 # Windows: consola (menu à esquerda, descrição à direita)
./manage.sh                  # Git Bash / macOS / Linux

.\manage.ps1 --run stack.deploy_development   # Mongo + seed + Express :3000 + Vite :5173
.\manage.ps1 --run stack.deploy_production    # Mongo + seed + vite build + Express :3000

```

Na consola: **s** pára a API e o Vite (fecha as janelas `TWA-api` e `TWA-frontend`); **x** pára também o MongoDB. Os logs do Express e do Vite aparecem nessas janelas. `Ctrl+C` numa delas pára só esse processo.

Ou os comandos do Caderno, à mão:

```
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

## Estrutura · Structure

```
client/src/
├── main.js                         createApp(App).use(router).mount('#app')
├── App.vue                         navegação + <RouterView> · navigation + <RouterView>
├── router.js                       uma rota por ecrã · one route per screen
├── Home.vue                        página inicial: tema, grupo · home page: theme, group
├── useLoad.js                      loading | error | ready (Diego); o Pokémon importa-o
├── api/getJSON.js                  fetch de Items, Moves e Abilities (Items: também POST/PUT/DELETE) · their fetch
├── shared/api/get-json.js          fetch usado só pelo Pokémon · Pokémon fetch only
├── features/pokemon/               pokemon.api.js + api/ + pages/ + components/ + tests/
└── entities/
    ├── moves/                      Pedro Silva: /move/
    ├── items/                      Diego Vilela: /item/
    └── abilities/                  Elber António: /api/abilities (client)
server/
├── .env.example                    PORT e MONGODB_URI
├── data/pokemon.json · items.json · moves.json  amostras do seed (≥ 10 cada)
└── src/
    ├── server.js                   listen + mongoose.connect
    ├── app.js                      /api/pokemon · /api/items · /api/moves · /api/abilities
    ├── config.js                   PORT, MONGODB_URI
    ├── errors.js · validate.js
    └── entities/
        ├── pokemon/                model.js, schema.js, router.js, map.js
        ├── items/                  model.js, router.js, seed.js, move-ref.js (Diego)
        ├── moves/                  model.js, schema.js, map.js, router.js, seed.js (Pedro)
        └── abilities/              model.js, schema.js, map.js, router.js, seed.js (Elber)

```

**Pokémon** vive em `client/src/features/pokemon/` e `server/src/entities/pokemon/`. As rotas `/pokemon`, `/pokemon/new`, `/pokemon/search`, `/pokemon/:id/edit` e `/pokemon/:id` estão no `router.js`. O cliente chama `/api/pokemon`. Items, Moves e Abilities continuam em `client/src/entities/` e têm os respetivos endpoints sob `/api/` (`/api/items`, `/api/moves`, `/api/abilities`), tendo a pasta `api/` antiga sido removida e a lógica de Abilities migrada para `server/src/entities/abilities/`. · **Pokémon** lives in `client/src/features/pokemon/` and `server/src/entities/pokemon/`. The `/pokemon`, `/pokemon/new`, `/pokemon/search`, `/pokemon/:id/edit`, and `/pokemon/:id` routes are in `router.js`. The client calls `/api/pokemon`. Items, Moves, and Abilities stay under `client/src/entities/` and use `/api/items`, `/api/moves`, and `/api/abilities`, with the legacy `api/` folder removed and Abilities migrated into `server/src/entities/abilities/`.

**Porquê esta forma · Why this shape**

O ecrã Pokémon chama-se `*Page.vue` e a criação `PokemonCreatePage.vue`. O nome da rota continua `pokemon-new`. A entrada pública é `pokemon.api.js`. Items, Moves e Abilities não foram movidos de pasta no cliente; no servidor, Abilities foi integrada em `server/src/entities/abilities/` e ligada em `server/src/app.js` e `server/src/seed.js` (100 abilities a partir da PokéAPI). O Pokémon importa `useLoad.js` tal como está. O cliente é JavaScript. O logger de desenvolvimento continua em `client/src/entities/Pokemon/api/development/log.js` e é reexportado por `app/development/index.js`. · Pokémon screens are `*Page.vue` and the create screen is `PokemonCreatePage.vue`. The route name stays `pokemon-new`. The public module is `pokemon.api.js`. Items, Moves, and Abilities were not moved to another folder on the client; on the server, Abilities lives under `server/src/entities/abilities/` and is wired into `server/src/app.js` and `server/src/seed.js` (100 abilities seeded from PokéAPI). Pokémon imports `useLoad.js` as it is. The client is JavaScript. The dev logger still lives at `client/src/entities/Pokemon/api/development/log.js` and is re-exported from `app/development/index.js`.

## Calendário · Calendar

| Marco · Milestone | O quê · What | Peso · Weight | Prazo · Deadline | 
| ----- | ----- | ----- | ----- | 
| **M1** | Vue sobre a API pública: lista, detalhe, formulário, routing, um ecrã por membro · Vue over the public API: list, detail, form, routing, one screen per member | 10% | dom. · Sun 08/11/2026 | 
| **M2** | API própria Node + Express + MongoDB, uma entidade por membro, com relações; o frontend passa a usá-la · your own API, one entity per member, with relations; the frontend switches to it | 15% | dom. · Sun 06/12/2026 | 
| **M3** | PWA + Canvas + relatório ≤ 2 páginas + apresentação no workshop de 14/01 · PWA + Canvas + report ≤ 2 pages + presentation at the 14/01 workshop | 15% | dom. · Sun 17/01/2027 | 

**IA generativa · Generative AI:** permitida no projeto com **declaração obrigatória** no README e no relatório (o que, onde, como foi verificado). · allowed in the project with a **mandatory declaration** in the README and the report (what, where, how it was checked).

## Endpoints (Pokémon)

| Método | Caminho | O quê | 
| ----- | ----- | ----- | 
| GET | `/api/pokemon?page=&q=` | Lista paginada. Cada linha é `{ id, name }`. `q` filtra o `name`. | 
| GET | `/api/pokemon/:id` | Um documento. `:id` é o `_id`, o `name`, ou o número da Pokédex (`pokeNumber`). | 
| POST | `/api/pokemon` | Cria; 201. Corpo do formulário. | 
| PUT | `/api/pokemon/:id` | Substitui nome, tipo, altura e peso. As estatísticas do seed mantêm-se. | 
| DELETE | `/api/pokemon/:id` | Remove; 204. | 

O detalhe devolve `id`, `pokeNumber`, `name`, `types`, `height`, `weight`, `sprite`, `spriteShiny`, `stats` e `statsTotal`. O mesmo schema Zod em `server/src/entities/pokemon/schema.js` valida essa resposta no servidor e no cliente. Um campo a mais, em falta, ou com o tipo errado é rejeitado. A entrada está anotada como `unknown` e a saída como o documento. `npm test` inclui essa verificação de tipos. Nesse ficheiro estão também `LIST_PAGE_SIZE` (20), `LIST_PAGE_SIZE_MAX` (50), `MAX_PAGE` (10000), os padrões do nome, do tipo, do id e do número da Pokédex, e o fator ×10 da altura e do peso. O `skip` da página está só no `router.js`. `MONGODB_URI` é lido só em `server/src/config.js`. Não inclui ability, texto de espécie, género, taxa de captura, evoluções nem fraquezas. O bloco de estatísticas só aparece quando há valores. · Detail returns `id`, `pokeNumber`, `name`, `types`, `height`, `weight`, `sprite`, `spriteShiny`, `stats`, and `statsTotal`. The same Zod schema in `server/src/entities/pokemon/schema.js` checks that response on the server and on the client. An extra field, a missing field, or a wrong type is rejected. Input is annotated as `unknown` and the return is the document. `npm test` typechecks that path. That file also defines `LIST_PAGE_SIZE` (20), `LIST_PAGE_SIZE_MAX` (50), `MAX_PAGE` (10000), the name, type, id, and Pokédex patterns, and the ×10 size factor. The page skip lives only in `router.js`. `MONGODB_URI` is read only in `server/src/config.js`. It does not include an ability, species text, gender, catch rate, evolutions, or weaknesses. The stats block appears only when values are present.

O formulário envia `type` (uma string), `height` em metros e `weight` em quilogramas. O MongoDB guarda `types` (array), altura em decímetros e peso em hectogramas. A resposta pública usa `id` (string do `_id`). A lista mostra o nome formatado; a chave da rota continua a ser o `id`.

## Endpoints (Moves)

| Método | Caminho | O quê | 
| ----- | ----- | ----- | 
| GET | `/api/moves?page=&q=&limit=&pokemon=` | Lista paginada `{ count, page, pages, results }`; `q` pesquisa por nome, id MongoDB ou número original do move; `pokemon` filtra pelos moves associados ao ID MongoDB do Pokémon. Cada move inclui `pokemons: [{ id, name }]`. | 
| GET | `/api/moves/:id` | Um move, pelo `_id` MongoDB, nome ou número original. | 
| POST | `/api/moves` | Cria um move; 201 + `Location`. | 
| PUT | `/api/moves/:id` | Substitui os dados do move; 200. | 
| DELETE | `/api/moves/:id` | Remove; 204. | 

O cliente usa `/api/moves`; os dados persistem na coleção `moves`. O seed contém 10 exemplos, incluindo os quatro moves referenciados pelos Items. A listagem mantém paginação de 15 por página e a pesquisa devolve resultados até 1000. A relação Move → Pokémon guarda referências em `Move.pokemons`. O servidor aceita `GET /api/moves?pokemon=<id>`; nenhum ecrã envia essa query. O mapa completo está na secção Relações. · The client uses `/api/moves`. The Move → Pokémon link is stored on `Move.pokemons`. The server accepts `GET /api/moves?pokemon=<id>`; no screen sends that query. The full map is in Relations.

## Endpoints (Items)

| Método | Caminho | O quê | 
| ----- | ----- | ----- | 
| GET | `/api/items?page=&limit=&q=&pocket=` | Lista paginada `{ count, page, pageSize, results }` (20 por página, máx. 50). `q` filtra o nome (sem distinguir maiúsculas), `pocket` filtra o bolso. | 
| GET | `/api/items/:id` | Um item, com o `move` resolvido por `populate` (`{ id, name, type }`). `:id` é o `_id`. | 
| POST | `/api/items` | Cria; 201 + `Location`. | 
| PUT | `/api/items/:id` | Substitui o item; o que não vier no corpo volta ao valor por defeito. 200. | 
| DELETE | `/api/items/:id` | Remove; 204. | 

Erros: **400** `{ "errors": { "campo": "mensagem" } }` quando a validação falha (inclui nome repetido, bolso inválido, custo negativo, URL do sprite inválido); **404** `{ "error": "..." }` quando o id não existe, está mal formado, ou a rota não existe. Nunca HTML e nunca 500 por causa de dados inválidos.

| Campo | Tipo | Regras | 
| ----- | ----- | ----- | 
| `name` | String | obrigatório, `trim`, 2 a 60 caracteres, único | 
| `pocket` | String | obrigatório, um de `misc`, `medicine`, `pokeballs`, `machines`, `berries`, `mail`, `battle`, `key` | 
| `category` | String | obrigatório, `trim`, até 60 caracteres | 
| `cost` | Number | obrigatório, por defeito 0, entre 0 e 999999 | 
| `effect` | String | `trim`, até 500 caracteres | 
| `sprite` | String | URL `http(s)` ou vazio | 
| `move` | ObjectId → `Move` | opcional; o move que uma TM/HM ensina | 
| `createdAt`, `updatedAt` | Date | `timestamps` do Mongoose | 

## Endpoints (Abilities)

| Método | Caminho | O quê | 
| ----- | ----- | ----- | 
| GET | `/api/abilities?page=&q=&limit=` | Lista paginada `{ count, results }` (com `id`, `name` e campos mapeados). | 
| GET | `/api/abilities/:id` | Detalhe de uma ability (`id`, `name`, `generation`, `isMainSeries`, `effect`, `shortEffect`, `pokemons`). | 
| POST | `/api/abilities` | Cria uma ability; 201. | 
| PUT | `/api/abilities/:id` | Atualiza uma ability; 200. | 
| DELETE | `/api/abilities/:id` | Remove uma ability; 204. | 

O cliente chama `/api/abilities` através de `client/src/entities/abilities/api.js` e o `npm run seed` em `server/` popula 100 abilities a partir da PokéAPI.

## Relações · Relations

As relações guardadas apontam num só sentido: um Item aponta para um Move, e um Move aponta para vários Pokémon. O documento Pokémon não guarda listas de moves nem de items.

```
Item.move        -> Move
Move.pokemons[]  -> Pokémon

```

| Ecrã · Screen | Outro endpoint · Other endpoint | O que faz · What it does | 
| ----- | ----- | ----- | 
| Items, criar e editar (`ItemForm.vue`) | `GET /api/moves?limit=100` | Enche o select “Teaches move”. O `POST` ou `PUT` `/api/items` envia o `move` escolhido (`null` se nenhum). | 
| Items, detalhe (`ItemDetail.vue`) | nenhum · none | `GET /api/items/:id` já traz `move` como `{ id, name, type }`. O nome liga a `move-detail` (`/moves/:id`). | 
| Moves, criar (`MoveForm.vue` em `MoveNew.vue`) | `GET /api/pokemon?page=&limit=50` | Percorre todas as páginas e mostra uma caixa por Pokémon com `id` e `name`. | 
| Moves, detalhe (`MoveDetail.vue`) | nenhum · none | `GET /api/moves/:id` já traz `pokemons` como `[{ id, name }]`. Cada nome liga a `pokemon-detail` (`/pokemon/:id`). | 
| Pokémon, lista (`PokemonListPage.vue`) | nenhum · none | Só o nome. O link é `/pokemon/<name>`. · The name only. The link is `/pokemon/<name>`. | 
| Pokémon, detalhe (`PokemonDetailPage.vue`) | `list` e `get` de Moves, Items e Abilities · their `list` and `get` | Chama essas funções sem `signal` para mostrar nomes; uma falha em qualquer delas não bloqueia o Pokémon. | 
| Abilities | `/api/abilities` | O detalhe mostra os Pokémon associados em `pokemons` e os dados persistidos no MongoDB. · Detail shows associated Pokémon in `pokemons` and data persisted in MongoDB. | 

No servidor, o router de Items recusa um `move` que não exista e faz `populate` de `name` e `type`. O router de Moves recusa um id de Pokémon que não exista e faz `populate` de `name`. Nenhum router atualiza o outro lado da relação quando apaga ou edita.

| Campo guardado · Stored field | Ficheiro · File | 
| ----- | ----- | 
| `move` em Item, `ObjectId` para `Move` | `server/src/entities/items/model.js` | 
| `pokemons` em Move, lista de `ObjectId` para `Pokemon` | `server/src/entities/moves/model.js` | 
| select e checkboxes | `client/src/entities/items/ItemForm.vue`, `client/src/entities/moves/components/MoveForm.vue` | 

## Relações · Relations

As relações guardadas apontam num só sentido: um Item aponta para um Move, e um Move aponta para vários Pokémon. O documento Pokémon não guarda moves, items nem abilities. Abilities continua em `https://pokeapi.co/api/v2/ability` e não escreve nestas coleções. · Stored relations point one way: an Item points at a Move, and a Move points at many Pokémon. A Pokémon document does not store moves, items, or abilities. Abilities still calls PokéAPI and does not write these collections.

```text
Item.move          →  Move
Move.pokemons[]    →  Pokémon
```

| Ecrã · Screen | Outro endpoint · Other endpoint | O que faz · What it does |
|---|---|---|
| Items, criar e editar (`ItemForm.vue`) | `GET /api/moves?limit=100` | Enche o select “Teaches move”. O `POST` ou `PUT /api/items` envia o id escolhido em `move`. Se a lista falhar, o select fica vazio e o formulário continua. · Fills the move select. Create and update send the chosen id. A failed list leaves the select empty and the form still submits. |
| Items, detalhe (`ItemDetail.vue`) | nenhum · none | `GET /api/items/:id` já traz `move` como `{ id, name, type }`. O nome liga a `move-detail`. · The item response already includes the move. The name links to the move screen. |
| Moves, criar (`MoveForm.vue` em `MoveNew.vue`) | `GET /api/pokemon?page=&limit=50` | Percorre todas as páginas e mostra uma caixa por Pokémon. O `POST /api/moves` envia os ids em `pokemons`. Não há ecrã de edição de moves. · Walks every page and shows one checkbox per Pokémon. Create sends those ids. There is no move edit screen. |
| Moves, detalhe (`MoveDetail.vue`) | nenhum · none | `GET /api/moves/:id` já traz `pokemons` como `[{ id, name }]`. Cada nome liga a `pokemon-detail`. · The move response already includes the Pokémon. Each name links to the Pokémon screen. |
| Pokémon, lista (`PokemonListPage.vue`) | nenhum · none | Só o nome. O link é `/pokemon/<name>`. · The name only. The link is `/pokemon/<name>`. |
| Pokémon, detalhe (`PokemonDetailPage.vue`) | `list` e `get` de Moves, Items e Abilities · their `list` and `get` | Chama essas funções sem alterar os ficheiros deles. Um move aparece quando o `get` do move traz este Pokémon em `pokemons`. Um item aparece quando o `get` do item ensina um desses moves. Uma ability aparece quando o `get` da ability inclui o nome. Um endereço com `_id` passa a ser `/pokemon/<name>`. O seed deixa `pokemons` vazio, por isso moves e items ficam em branco até alguém gravar um move com Pokémon. · Calls those functions and does not change their files. A move appears when that move’s `get` lists this Pokémon. An item appears when its `get` teaches one of those moves. An ability appears when its `get` includes the name. A document-id address becomes `/pokemon/<name>`. The seed leaves `pokemons` empty, so moves and items stay blank until someone saves a move with a Pokémon. |
| Abilities | PokéAPI `/ability/` | O detalhe mostra nomes vindos dessa resposta. O que o formulário cria fica em memória. · Detail shows names from that payload. Creates stay in memory. |

No servidor, o router de Items recusa um `move` que não exista e faz `populate` de `name` e `type`. O router de Moves recusa um id de Pokémon que não exista e faz `populate` de `name` na lista e no detalhe. O seed grava Pokémon, depois Moves, depois Items: o `moveName` de uma TM passa a ser o `_id` do Move. · On the server, Items rejects a missing move and populates `name` and `type`. Moves rejects a missing Pokémon and populates `name` on the list and the detail. Seed writes Pokémon, then Moves, then Items, and turns a TM `moveName` into a Move id.

| Campo guardado · Stored field | Ficheiro · File |
|---|---|
| `move` em Item, `ObjectId` para `Move` | `server/src/entities/items/model.js` |
| `pokemons` em Move, lista de `ObjectId` para `Pokemon` | `server/src/entities/moves/model.js` |
| select e checkboxes | `client/src/entities/items/ItemForm.vue`, `client/src/entities/moves/components/MoveForm.vue` |

## O que corrigimos do M1

 m2-abilities-elber
* O formulário já não guarda em memória: o POST vai para a API do grupo e sobrevive ao F5.

* Os identificadores da lista e do detalhe passaram a ser o `_id` do MongoDB. A pesquisa também aceita o nome e o número da Pokédex (`/pokemon/1` abre o Bulbasaur).

* Há ecrã de edição em `/pokemon/:id/edit` e apagar no detalhe, com confirmação.

* Os erros 400 da API aparecem ao lado do campo no mesmo `PokemonForm.vue`.

* O Vite envia `/api` para `http://localhost:3000`.

* Abilities no cliente foi atualizado para o novo formato da API (`count`, `results`, `id`, `pokemons`) e a pasta `api/` antiga foi removida.

* **Items (Diego):** o formulário já não guarda numa lista local em memória (`localStore.js` foi apagado): o POST vai para `/api/items` e o item continua lá depois do F5 e de reiniciar o servidor.

* **Items:** há ecrã de edição em `/items/:id/edit`, que reutiliza o `ItemForm.vue`, e apagar no detalhe, com confirmação. Os erros 400 aparecem ao lado do campo e um 404 mostra "Item não encontrado" com Retry.

* **Items:** o `getJSON` aceita `method` e `body` e os seus erros trazem `status` e `errors`; `getJSON(url)` continua a funcionar igual para Moves e Abilities.

<!-- Diego: acrescenta aqui o que o professor apontou no M1 e o que corrigiste.

## Quem fez o quê · Who did what

| Membro · Member | Entidade · Entity | Pasta · Folder | 
| ----- | ----- | ----- | 
| Tiago Leite | Pokémon | `client/src/features/pokemon/` + `server/src/entities/pokemon/` | 
| Pedro Silva | Moves | `client/src/entities/moves/` + `server/src/entities/moves/` + `server/data/moves.json` | 
| Diego Vilela | Items | `client/src/entities/items/` + `server/src/entities/items/` + `server/data/items.json` + `client/src/useLoad.js` | 
| Elber António | Abilities | `client/src/entities/abilities/` + `server/src/entities/abilities/` | 

Notas sobre Items · Notes on Items:

* A lista da PokéAPI só devolve `name` e `url`; o `api.js` extrai o id do `url` e o detalhe vai a `/item/{id}`.

* No M2 a lista, o detalhe, a criação, a edição e o apagar falam com `/api/items`. A página, a pesquisa (`q`) e o filtro de bolso (`pocket`) ficam no URL. Os ids são o `_id` do MongoDB.

* O seed (`server/data/items.json`) tem 16 itens escritos à mão a partir da PokéAPI (12 bolas e 4 TMs); as TMs apontam para um move pelo nome.

Notas sobre Abilities · Notes on Abilities:

* No M1 a lista da PokéAPI (`/ability/?limit=20&offset=N`) só devolvia `name` e `url`, com criação em memória no cliente.

* No M2 a entidade passou a usar a API Express em `/api/abilities` (`server/src/entities/abilities/`) e o `npm run seed` popula 100 abilities a partir da PokéAPI, com `client/src/entities/abilities/api.js` adaptado a `{ count, results, id, pokemons }`.

## Declaração de IA · AI declaration

**Pokémon (Tiago Leite):**

* **O quê · What:** Grok (Cursor) implementou o M2 da entidade Pokémon: API Express em `server/src/entities/pokemon/` (`model.js`, `schema.js`, `router.js`, `map.js`), schema Zod, seed de 10 documentos, cliente `list` / `get` / `create` / `update` / `remove` sobre `/api/pokemon`, e pesquisa por `_id`, nome ou número da Pokédex. O detalhe guarda só os campos do recurso Pokémon. · Grok (Cursor) implemented Pokémon M2 on `/api/pokemon`: Express API, Zod schema, a 10-document seed, client `list` / `get` / `create` / `update` / `remove`, and lookup by document id, name, or Pokédex number. Detail stores only the Pokémon resource fields.

* **Onde · Where:** `server/src/` (esqueleto e `entities/pokemon/`), `server/data/pokemon.json`, `client/src/features/pokemon/`, rotas Pokémon em `client/src/router.js`, proxy em `client/vite.config.js`, `scripts/manage-console.mjs`, `scripts/manage-environment.mjs`, `README.md`.

* **Como foi verificado · How it was checked:** `npm run test:pokemon-api` (34 testes simulados a `/api/pokemon`) e `cd server && npm test` (28 testes, sem Mongo, incluindo a verificação de tipos). Com o MongoDB local: `npm run seed` (10 documentos) e `GET /api/pokemon/1` devolve Bulbasaur com tipos, altura, peso, sprites e estatísticas, sem ability nem evoluções. No browser: lista de 10, pesquisa `25` abre o Pikachu, gravar a edição mantém as estatísticas, e um create sem estatísticas não mostra esse bloco. O registo de prova foi apagado e a lista voltou a 10.

**Items (Diego Vilela):**

* **O quê · What:** Claude (Anthropic) gerou o M1 (entidade Items e composable `useLoad`) e o M2: a API Express e Mongoose de Items (model com `ref` para Move, router CRUD com `?page`, `?q` e `?pocket`, seed), `server/data/items.json`, e no cliente o `api.js`, `ItemsList`, `ItemDetail`, `ItemForm`, `ItemNew` e `ItemEdit` sobre `/api/items`. Adaptou o código ao esqueleto do servidor do Tiago e acrescentou `method` e `body` ao `getJSON`. · Claude (Anthropic) generated M1 (Items entity and `useLoad`) and M2: the Express and Mongoose Items API, the seed, and the client screens over `/api/items`, adapted to Tiago's server skeleton.

* **Onde · Where:** `server/src/entities/items/*`, `server/data/items.json`, `client/src/entities/items/*`, `client/src/api/getJSON.js`, `client/src/useLoad.js`, uma linha em `server/src/app.js`, três em `server/src/seed.js`, uma asserção em `server/test/files.test.mjs`, `client/src/router.js` e esta secção do README.

* **Como foi verificado · How it was checked:** `vite build` sem erros; `cd server && npm test` (28) e `npm run test:pokemon-api` (34) continuam a passar. O Claude testou o router real de Items com uma base de dados simulada (52 verificações HTTP: 200, 201, 204, 400 e 404 em JSON, id mal formado, seed duas vezes sem duplicar, populate) e o cliente no browser com o Vite (22 verificações: lista, pesquisa, filtro, detalhe, criar, editar, apagar, erros do servidor ao lado do campo, servidor em baixo). Com o MongoDB local: `npm run seed` duas vezes (16 Items, sem duplicar), `curl` a `GET /api/items` (200), `GET /api/items/abc` (404 em JSON) e a um `POST` inválido (400 com `errors`). No browser: o `tm24` mostra o move Thunderbolt, criar um item e carregar F5 mantém-no, e editar para um nome repetido mostra o erro ao lado do campo.

**Moves (Pedro Silva):**

**M1**

* **Moves e integração com `main`**

* **O quê · What:** O assistente de IA do Copilot no VS Code ajudou a atualizar a branch `moves` com as alterações da `main` e a resolver o merge, preservando a navegação e as rotas de Moves e Abilities. Também ajudou a implementar etiquetas coloridas para os tipos dos moves e uma pesquisa em tempo real por nome parcial.

* **Onde · Where:** `client/src/App.vue`, `client/src/router.js` e `client/src/entities/moves/` (etiquetas de tipo e pesquisa em tempo real).

* **Como foi verificado · How it was checked:** O utilizador resolveu os conflitos e concluiu o merge. `npm.cmd run build` foi executado na pasta `client` e terminou sem erros.

**M2**

* **O quê · What:** O Copilot ajudou-me a substituir, na entidade Moves, a utilização da PokéAPI por uma API própria. Também me ajudou a compreender a estrutura da API anterior, adaptar o frontend à API local e configurar as ligações entre o frontend, o Express e o MongoDB, incluindo ajustes de sintaxe e integração.

* **Onde · Where:** `client/src/entities/moves/*`, `server/src/entities/moves/*`, `server/data/moves.json`, `server/src/app.js`, `server/src/seed.js` e os testes relacionados em `server/test/`.

* **Como foi verificado · How it was checked:** `cd server && npm test` (35 testes), `cd client && npm run test:pokemon-api` (34 testes) e `npm run build`. Também testei a API com o MongoDB local: seed, listagem, pesquisa, detalhe, criação, atualização, remoção e a relação Item → Move com `populate`.

**Abilities (Elber António):**

* **O quê · What:** Claude (Anthropic) gerou a entidade Abilities (`api.js`, `AbilitiesList.vue`, `AbilityDetail.vue`, `AbilityForm.vue`, `AbilityNew.vue`) e acrescentou as rotas ao `router.js`, o link à `App.vue` e o link da entidade à `Home.vue`.

* **Onde · Where:** `client/src/entities/abilities/*`, `client/src/router.js`, `client/src/App.vue`, `client/src/Home.vue` e a secção Abilities deste README.

* **Como foi verificado · How it was checked:** `npm run build` sem erros e `api.js` testada com respostas simuladas da PokéAPI (lista, página 2, detalhe, item local). Teste manual no browser: lista, página 2, detalhe, reload do detalhe e `/abilities/new` → guardar → back (o item novo aparece primeiro, marcado como local), consola sem erros.

**Abilities (Elber António), M2:**

* **O quê · What:** A assistência de IA (Claude / Gemini) ajudou a estruturar a entidade Abilities no servidor (`server/src/entities/abilities/` com `model.js`, `schema.js`, `map.js`, `router.js` e `seed.js` a partir da PokéAPI), a ligá-la em `server/src/app.js` e `server/src/seed.js`, a adaptar `client/src/entities/abilities/api.js` ao novo formato da resposta (`count`, `results`, `id`, `pokemons`), a remover a pasta `api/` antiga e a atualizar a documentação e os comandos de Git.

* **Onde · Where:** `server/src/entities/abilities/*`, `server/src/app.js`, `server/src/seed.js`, `client/src/entities/abilities/api.js`, remoção de `api/` e este `README.md`.

* **Como foi verificado · How it was checked:** Execução de `npm run seed` em `server/` (100 abilities populadas), verificação da remoção da pasta `api/` no Git e atualização do cliente e da documentação.