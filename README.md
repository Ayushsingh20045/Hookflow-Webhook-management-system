# Hookflow

Hookflow is a NestJS service that provides the authentication foundation for a webhook-management system. The currently implemented API supports user registration, cookie-based sign-in, protected user routes, and refresh-token rotation backed by MySQL.

> Webhook creation, delivery, and retry processing are not implemented yet. Redis and BullMQ are present as project dependencies for that planned work.

## Features

- User registration with input validation and bcrypt password hashing
- JWT access tokens stored in HTTP-only cookies
- Refresh-token rotation with hashed tokens persisted in MySQL
- Refresh-token reuse detection and token-family revocation
- Protected user listing, lookup, and deletion routes
- MySQL and Redis development services via Docker Compose

## Prerequisites

- Node.js 20 or later
- npm
- Docker Desktop (recommended for local MySQL and Redis)

## Getting started

Install dependencies:

```bash
npm install
```

Start the local infrastructure:

```bash
docker compose up -d
```

Create a local `.env` file in the project root. It is ignored by Git and must never be committed. Use your own database credentials and long, unique JWT secrets.

```dotenv
PORT=<port>

DB_HOST=<database-host>
DB_PORT=<database-port>
DB_USERNAME=<database-username>
DB_PASSWORD=<database-password>
DB_DATABASE=<database-name>

REDIS_HOST=<redis-host>
REDIS_PORT=<redis-port>

JWT_ACCESS_SECRET=<long-random-secret>
JWT_REFRESH_SECRET=<long-random-secret>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
```

Apply the TypeORM migrations, then start the API in watch mode:

```bash
npx typeorm-ts-node-esm migration:run -d src/database/data-source.ts
npm run start:dev
```

The API listens at `http://localhost:3000` by default.

## API

All request bodies are JSON. Global validation removes unrecognized fields and rejects invalid input.

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/` | No | Health-style greeting (`Hello World!`) |
| `POST` | `/auth/register` | No | Create an account |
| `POST` | `/auth/login` | No | Sign in and set access/refresh cookies |
| `POST` | `/auth/refresh` | No | Rotate the refresh token and issue a new access cookie |
| `GET` | `/users` | Access-token cookie | List users |
| `GET` | `/users/:id` | Access-token cookie | Get one user |
| `DELETE` | `/users/:id` | Access-token cookie | Delete a user |

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "a-secure-password"
}
```

`name` is limited to 100 characters, `email` to 150, and passwords must be 8–72 characters.

### Login and refresh

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"a-secure-password"}'

curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/refresh
```

Login sets an `access_token` cookie for 15 minutes and a `refresh_token` cookie for seven days. Each successful refresh revokes the presented refresh token and creates a replacement in the same token family. Reusing a revoked token revokes that entire family.

For production, cookies are marked `Secure` when `NODE_ENV=production`; serve the API over HTTPS.

## Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start the API with file watching |
| `npm run build` | Compile the application |
| `npm run start:prod` | Run the compiled application |
| `npm run lint` | Run Oxlint over source and tests |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run format` | Format TypeScript source and tests |

## Local services

`docker-compose.yml` starts MySQL 8.4 on port `3306` and Redis 7 on port `6379`. Their data is kept in named Docker volumes (`mysql_data` and `redis_data`). Stop the containers with:

```bash
docker compose down
```

## Project structure

```text
src/
├── auth/             # Registration, login, JWT middleware, token refresh
├── users/            # User entity, service, and protected routes
├── refresh-tokens/   # Persisted refresh-token entity and revocation logic
├── database/         # TypeORM data source and migrations
├── config/           # Runtime configuration
└── main.ts           # Application bootstrap
```
