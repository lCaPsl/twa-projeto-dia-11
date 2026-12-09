# API · Pokédex & teams (M2)

API própria em **Node + Express + MongoDB (Mongoose)**. Neste ramo está a entidade **Abilities** (Elber António, 22507915). As restantes entidades (Pokémon, Moves, Items) são acrescentadas pelos outros membros do grupo.

## Requisitos

- Node.js 18 ou superior
- Uma base de dados MongoDB (por exemplo, um cluster gratuito no MongoDB Atlas)

## Como arrancar

```bash
cd api
npm install
cp .env.example .env      # no Windows: copy .env.example .env
```

Abre o `.env` e preenche `MONGODB_URI` com o endereço da base de dados (no Atlas: *Connect → Drivers*). Depois:

```bash
node src/seed-abilities.js   # povoa a base de dados com 100 habilidades da PokéAPI
node src/app.js              # arranca a API em http://localhost:3000
```

O seed pode ser corrido mais de uma vez: atualiza em vez de duplicar.

## Como arrancar o frontend

Noutro terminal:

```bash
cd client
npm install
npm run dev                  # http://localhost:5173
```

O frontend usa por defeito `http://localhost:3000/api`. Para outro endereço, define `VITE_API_URL` (por exemplo, num ficheiro `client/.env`).

## Estrutura

```
api/
  src/
    app.js                  servidor Express e ligação ao MongoDB
    models/ability.js       schema Mongoose da entidade Ability
    routes/ability.js       rotas CRUD
    seed-abilities.js       importa habilidades da PokéAPI
  .env.example              modelo de configuração (sem segredos)
```

## Entidade Ability

| Campo          | Tipo       | Notas                                      |
|----------------|------------|--------------------------------------------|
| `pokeId`       | Number     | id na PokéAPI (único)                      |
| `name`         | String     | obrigatório e único                        |
| `isMainSeries` | Boolean    |                                            |
| `generation`   | String     | ex.: `generation-iii`                      |
| `effect`       | String     | descrição completa                         |
| `shortEffect`  | String     | descrição curta                            |
| `pokemon`      | [ObjectId] | referência a `Pokemon` (relação)           |

A relação com Pokémon fica definida no model (`ref: 'Pokemon'`) e é completada quando o model do Pokémon estiver no repositório.

## Endpoints

Base: `http://localhost:3000/api/abilities`

| Método | Rota   | Descrição                                           |
|--------|--------|-----------------------------------------------------|
| GET    | `/`    | Lista paginada. Query: `page`, `limit`, `name`      |
| GET    | `/:id` | Uma habilidade pelo `_id`                           |
| POST   | `/`    | Cria uma habilidade (corpo JSON)                    |
| PUT    | `/:id` | Atualiza uma habilidade                             |
| DELETE | `/:id` | Apaga uma habilidade (responde 204)                 |

Exemplos:

```bash
# lista, página 2, 20 por página
curl "http://localhost:3000/api/abilities?page=2&limit=20"

# pesquisa por nome
curl "http://localhost:3000/api/abilities?name=guard"

# criar
curl -X POST http://localhost:3000/api/abilities \
  -H "Content-Type: application/json" \
  -d '{"name":"exemplo","generation":"generation-i","isMainSeries":true,"effect":"Texto"}'
```

Resposta da lista:

```json
{ "total": 100, "page": 1, "results": [ { "_id": "...", "name": "stench", "...": "..." } ] }
```

Erros: `400` (id inválido ou dados inválidos), `404` (não encontrado), `500` (erro do servidor), sempre no formato `{ "error": "mensagem" }`.